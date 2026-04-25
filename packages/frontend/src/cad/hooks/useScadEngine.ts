// React hook for OpenSCAD WASM compilation
// Clean room implementation

import { useState, useCallback, useRef, useEffect } from 'react';
import {
    ScadMessageType,
    ScadCompileRequest,
    ScadCompileResponse,
    ScadParameter,
    ScadWorkerResponse,
} from '../worker/types';

interface PendingRequest {
    resolve: (value: unknown) => void;
    reject: (error: Error) => void;
}

export interface UseScadEngineReturn {
    compile: (code: string, parameters?: ScadParameter[]) => void;
    compileData: (code: string, parameters?: ScadParameter[]) => Promise<Blob>;
    writeFile: (path: string, content: Blob | File) => Promise<void>;
    deleteFile: (path: string) => void;
    isCompiling: boolean;
    output: Blob | null;
    error: Error | null;
    logs: { stdout: string[]; stderr: string[] };
}

export function useScadEngine(): UseScadEngineReturn {
    const [isCompiling, setIsCompiling] = useState(false);
    const [output, setOutput] = useState<Blob | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const [logs, setLogs] = useState<{ stdout: string[]; stderr: string[] }>({ stdout: [], stderr: [] });

    // Store worker in a ref to persist across renders but allow cleanup
    const workerRef = useRef<Worker | null>(null);
    const pendingRef = useRef<Map<string, PendingRequest>>(new Map());
    const requestIdRef = useRef(0);

    // Generate unique request ID
    const generateId = useCallback(() => {
        return `req-${Date.now()}-${++requestIdRef.current}`;
    }, []);

    // Get or create worker
    const getWorker = useCallback(() => {
        if (!workerRef.current) {
            workerRef.current = new Worker(
                new URL('../worker/scadEngine.ts', import.meta.url),
                { type: 'module' }
            );
        }
        return workerRef.current;
    }, []);

    // Message handler to process worker responses
    const handleMessage = useCallback((event: MessageEvent<ScadWorkerResponse>) => {
        const { id, type, data, error: respError } = event.data;

        // 1. Handle Promise-based requests (compileData, writeFile, etc.)
        // These utilize the 'id' to find the specific resolver.
        if (id && pendingRef.current.has(id)) {
            const pending = pendingRef.current.get(id)!;
            pendingRef.current.delete(id);

            if (respError) {
                pending.reject(new Error(respError.message));
            } else {
                pending.resolve(data);
            }
            return;
        }

        // 2. Handle Fire-and-Forget Compilation Results (Global State)
        // Only update global 'isCompiling' state if this message corresponds 
        // to a manual 'compile()' call (which doesn't use the promise system).
        if (type === ScadMessageType.COMPILE) {

            // We only turn off the global spinner if we receive a result that WASN'T handled by the promise system above.
            // (The promise system returns early, so we only reach here for global compilations)
            setIsCompiling(false);

            if (respError) {
                setError(new Error(respError.message));
                setOutput(null);
                setLogs({ stdout: [], stderr: respError.stderr || [] });
            } else if (data && typeof data === 'object' && 'output' in data) {
                const response = data as ScadCompileResponse;
                if (response.output) {
                    const mimeType = response.outputFormat === 'svg' ? 'image/svg+xml' : 'model/stl';
                    setOutput(new Blob([response.output], { type: mimeType }));
                }
                setLogs(response.logs);
                setError(null);
            }
        }
    }, []);

    // Setup worker listener
    useEffect(() => {
        const worker = getWorker();
        worker.addEventListener('message', handleMessage);

        return () => {
            worker.removeEventListener('message', handleMessage);
            workerRef.current?.terminate();
            workerRef.current = null;
            pendingRef.current.forEach(pending => pending.reject(new Error('Worker terminated')));
            pendingRef.current.clear();
        };
    }, [getWorker, handleMessage]);

    // Main Compile Function (Updates Global UI State)
    const compile = useCallback(async (code: string, parameters: ScadParameter[] = []) => {
        setIsCompiling(true); // Triggers loading spinner
        setError(null);

        const worker = getWorker();
        const request: ScadCompileRequest = {
            code,
            parameters,
            outputFormat: 'stl',
        };

        worker.postMessage({
            id: generateId(),
            type: ScadMessageType.COMPILE,
            data: request,
        });
    }, [getWorker, generateId]);

    // Batch Compile Function (Silent, Promise-based)
    // Does NOT trigger setIsCompiling(true)
    const compileData = useCallback((code: string, parameters: ScadParameter[] = []): Promise<Blob> => {
        const worker = getWorker();
        const id = generateId();
        const request: ScadCompileRequest = {
            code,
            parameters,
            outputFormat: 'stl',
        };

        return new Promise((resolve, reject) => {
            pendingRef.current.set(id, {
                resolve: (data: unknown) => {
                    const response = data as ScadCompileResponse;
                    if (response.output) {
                        const mimeType = response.outputFormat === 'svg' ? 'image/svg+xml' : 'model/stl';
                        resolve(new Blob([response.output], { type: mimeType }));
                    } else {
                        reject(new Error('No output generated'));
                    }
                },
                reject
            });

            worker.postMessage({
                id,
                type: ScadMessageType.COMPILE,
                data: request,
            });
        });
    }, [getWorker, generateId]);

    // Write file to virtual filesystem (Silent)
    const writeFile = useCallback(async (path: string, content: Blob | File): Promise<void> => {
        const worker = getWorker();
        const id = generateId();
        const arrayBuffer = await content.arrayBuffer();

        return new Promise((resolve, reject) => {
            pendingRef.current.set(id, {
                resolve: () => resolve(),
                reject,
            });

            worker.postMessage(
                {
                    id,
                    type: ScadMessageType.WRITE_FILE,
                    data: { path, content: arrayBuffer, type: content.type },
                },
                [arrayBuffer]
            );
        });
    }, [getWorker, generateId]);

    // Delete file (Silent)
    const deleteFile = useCallback((path: string) => {
        const worker = getWorker();
        worker.postMessage({
            id: generateId(),
            type: ScadMessageType.DELETE_FILE,
            data: { path },
        });
    }, [getWorker, generateId]);

    return {
        compile,
        compileData,
        writeFile,
        deleteFile,
        isCompiling,
        output,
        error,
        logs,
    };
}
