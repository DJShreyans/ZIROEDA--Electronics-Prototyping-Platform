// Worker message types for OpenSCAD communication

export enum ScadMessageType {
    COMPILE = 'compile',
    EXPORT = 'export',
    WRITE_FILE = 'fs.write',
    READ_FILE = 'fs.read',
    DELETE_FILE = 'fs.unlink',
}

export interface ScadParameter {
    name: string;
    type: 'number' | 'string' | 'boolean' | 'number[]' | 'string[]';
    value: number | string | boolean | number[] | string[];
    defaultValue?: number | string | boolean | number[] | string[];
    min?: number;
    max?: number;
    step?: number;
    description?: string;
}

export interface ScadCompileRequest {
    code: string;
    parameters: ScadParameter[];
    outputFormat: 'stl' | 'svg';
}

export interface ScadFileRequest {
    path: string;
    content?: ArrayBuffer | File;
    type?: string;
}

export interface ScadCompileResponse {
    output?: Uint8Array;
    exitCode: number;
    duration: number;
    outputFormat: string;
    logs: {
        stdout: string[];
        stderr: string[];
    };
}

export interface ScadWorkerMessage {
    id: string;
    type: ScadMessageType;
    data: ScadCompileRequest | ScadFileRequest;
}

export interface ScadWorkerResponse {
    id: string;
    type: ScadMessageType;
    data: ScadCompileResponse | ScadFileRequest | boolean | null;
    error?: {
        name: string;
        message: string;
        code?: string;
        stderr?: string[];
    };
}

export class ScadCompileError extends Error {
    code: string;
    stderr: string[];

    constructor(message: string, code: string, stderr: string[]) {
        super(message);
        this.name = 'ScadCompileError';
        this.code = code;
        this.stderr = stderr;
    }
}
