// OpenSCAD WASM Engine - handles compilation and file system
// Clean room implementation inspired by openscad-web-gui
/// <reference types="vite/client" />

import openscadFactory from '../vendor/openscad-wasm/openscad.js';
import type { OpenSCAD } from '../vendor/openscad-wasm/openscad.d';
import {
    ScadMessageType,
    ScadCompileRequest,
    ScadCompileResponse,
    ScadFileRequest,
    ScadCompileError,
} from './types';

// Font configuration for OpenSCAD
const FONTS_CONFIG = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig></fontconfig>`;

// Virtual files stored in memory (persisted across compilations)
interface VirtualFile {
    path: string;
    content: ArrayBuffer;
    type: string;
}

class ScadEngine {
    private logs = { stdout: [] as string[], stderr: [] as string[] };
    private virtualFiles: VirtualFile[] = [];
    private defaultFont: ArrayBuffer | null = null;

    // Create a new OpenSCAD instance
    private async createInstance(): Promise<OpenSCAD> {
        const instance = await openscadFactory({
            noInitialRun: true,
            print: (text: string) => this.logs.stdout.push(text),
            printErr: (text: string) => this.logs.stderr.push(text),
        });

        // Setup fonts directory
        await this.setupFonts(instance);

        // Mount virtual files
        await this.mountVirtualFiles(instance);

        return instance;
    }

    private async setupFonts(instance: OpenSCAD): Promise<void> {
        try {
            // Load default font if not cached - fonts are optional for most 3D work
            if (!this.defaultFont) {
                try {
                    const response = await fetch(`${import.meta.env.BASE_URL}Geist-Regular.ttf`);
                    if (response.ok) {
                        this.defaultFont = await response.arrayBuffer();
                    }
                } catch {
                    // Font not available, continue without it
                }
            }

            // Create fonts directory
            this.ensureDirectory(instance, '/fonts');

            // Write font config
            instance.FS.writeFile('/fonts/fonts.conf', FONTS_CONFIG);

            // Write default font if available
            if (this.defaultFont) {
                instance.FS.writeFile('/fonts/Geist-Regular.ttf', new Int8Array(this.defaultFont));
            }
        } catch {
            // Fonts are optional - continue without them
        }
    }

    private async mountVirtualFiles(instance: OpenSCAD): Promise<void> {
        for (const file of this.virtualFiles) {
            try {
                // Ensure parent directory exists
                const dirPath = file.path.split('/').slice(0, -1).join('/');
                if (dirPath) {
                    this.ensureDirectory(instance, dirPath);
                }

                // Write file content
                instance.FS.writeFile(file.path, new Int8Array(file.content));
            } catch (err) {
                console.warn(`[ScadEngine] Failed to mount file ${file.path}:`, err);
            }
        }
    }

    private ensureDirectory(instance: OpenSCAD, path: string): void {
        const parts = path.split('/').filter(Boolean);
        let currentPath = '';

        for (const part of parts) {
            currentPath += '/' + part;
            try {
                instance.FS.stat(currentPath);
            } catch {
                instance.FS.mkdir(currentPath);
            }
        }
    }

    private pathExists(instance: OpenSCAD, path: string): boolean {
        try {
            instance.FS.stat(path);
            return true;
        } catch {
            return false;
        }
    }

    // Compile OpenSCAD code to STL or SVG
    async compile(request: ScadCompileRequest): Promise<ScadCompileResponse> {
        const startTime = Date.now();

        // Reset logs
        this.logs = { stdout: [], stderr: [] };

        const instance = await this.createInstance();
        const inputPath = '/input.scad';
        const outputPath = `/output.${request.outputFormat}`;

        // Write input code
        instance.FS.writeFile(inputPath, request.code);

        // Build command arguments
        const args = [inputPath, '-o', outputPath];

        // Add parameters as -D flags
        for (const param of request.parameters) {
            try {
                const value = this.formatParameterValue(param.type, param.value);
                args.push(`-D${param.name}=${value}`);
            } catch (e) {
                console.warn(`Skipping invalid parameter ${param.name}`, e);
            }
        }

        // Add optimization flags
        args.push('--export-format=binstl');
        args.push('--enable=manifold');
        args.push('--enable=fast-csg');
        args.push('--enable=lazy-union');

        let exitCode: number;
        let output: Uint8Array | undefined;

        try {
            // Ensure strict string array for WASM
            const cleanArgs = args.map(arg => String(arg));
            exitCode = instance.callMain(cleanArgs);
        } catch (err) {
            console.error('WASM Crash:', err);
            throw new ScadCompileError(
                'OpenSCAD Engine Crash (Signature Mismatch). This usually means a Memory Access Error in the WASM kernel.',
                request.code,
                this.logs.stderr
            );
        }

        if (exitCode === 0) {
            try {
                output = instance.FS.readFile(outputPath, { encoding: 'binary' });
            } catch (err) {
                throw new ScadCompileError(
                    'Failed to read output file',
                    request.code,
                    this.logs.stderr
                );
            }
        } else {
            // Check if it's a 2D object error
            if (this.logs.stderr.some(line => line.includes('not a 3D object'))) {
                // Try SVG export for 2D objects
                const svgArgs = [...args.slice(0, -4), '--export-format=svg'];
                try {
                    exitCode = instance.callMain(svgArgs);
                    if (exitCode === 0) {
                        output = instance.FS.readFile('/output.svg', { encoding: 'binary' });
                        return {
                            output,
                            exitCode,
                            duration: Date.now() - startTime,
                            outputFormat: 'svg',
                            logs: this.logs,
                        };
                    }
                } catch {
                    // Fall through to error
                }
            }

            throw new ScadCompileError(
                'Compilation failed with exit code ' + exitCode,
                request.code,
                this.logs.stderr
            );
        }

        return {
            output,
            exitCode,
            duration: Date.now() - startTime,
            outputFormat: request.outputFormat,
            logs: this.logs,
        };
    }

    private formatParameterValue(type: string, value: unknown): string {
        if (type === 'string' && typeof value === 'string') {
            return `"${value.replace(/([\"'$`\\])/g, '\\$1')}"`;
        }
        if (type === 'number[]' && Array.isArray(value)) {
            return `[${value.join(',')}]`;
        }
        if (type === 'string[]' && Array.isArray(value)) {
            return `[${value.map(v => `"${String(v).replace(/([\"'$`\\])/g, '\\$1')}"`).join(',')}]`;
        }
        return String(value);
    }

    // Write a file to virtual filesystem
    async writeFile(request: ScadFileRequest): Promise<boolean> {
        if (!request.content) return false;

        // Remove existing file with same path
        this.virtualFiles = this.virtualFiles.filter(f => f.path !== request.path);

        // Convert to ArrayBuffer if needed
        let content: ArrayBuffer;
        if (request.content instanceof ArrayBuffer) {
            content = request.content;
        } else {
            content = await (request.content as File).arrayBuffer();
        }

        this.virtualFiles.push({
            path: request.path,
            content,
            type: request.type || 'application/octet-stream',
        });

        return true;
    }

    // Read a file from virtual filesystem
    async readFile(request: ScadFileRequest): Promise<ScadFileRequest> {
        const file = this.virtualFiles.find(f => f.path === request.path);
        return {
            path: request.path,
            content: file?.content,
            type: file?.type,
        };
    }

    // Delete a file from virtual filesystem
    async deleteFile(request: ScadFileRequest): Promise<boolean> {
        const initialLength = this.virtualFiles.length;
        this.virtualFiles = this.virtualFiles.filter(f => f.path !== request.path);
        return this.virtualFiles.length < initialLength;
    }
}

// Create singleton engine instance
const engine = new ScadEngine();

// Handle messages from main thread
self.onmessage = async (event: MessageEvent) => {
    const { id, type, data } = event.data;

    try {
        let result: ScadCompileResponse | ScadFileRequest | boolean | null = null;

        switch (type) {
            case ScadMessageType.COMPILE:
                result = await engine.compile(data as ScadCompileRequest);
                break;
            case ScadMessageType.WRITE_FILE:
                result = await engine.writeFile(data as ScadFileRequest);
                break;
            case ScadMessageType.READ_FILE:
                result = await engine.readFile(data as ScadFileRequest);
                break;
            case ScadMessageType.DELETE_FILE:
                result = await engine.deleteFile(data as ScadFileRequest);
                break;
        }

        self.postMessage({ id, type, data: result });
    } catch (err) {
        const error = err instanceof ScadCompileError
            ? { name: 'ScadCompileError', message: err.message, code: err.code, stderr: err.stderr }
            : { name: 'Error', message: err instanceof Error ? err.message : 'Unknown error' };

        self.postMessage({ id, type, data: null, error });
    }
};
