// OpenSCAD WASM TypeScript declarations

export interface OpenSCADInitOptions {
    noInitialRun: boolean;
    print?: (text: string) => void;
    printErr?: (text: string) => void;
}

export interface OpenSCADFS {
    mkdir(path: string): void;
    rename(oldpath: string, newpath: string): void;
    rmdir(path: string): void;
    stat(path: string): unknown;
    readFile(path: string): string | Uint8Array;
    readFile(path: string, opts: { encoding: 'utf8' }): string;
    readFile(path: string, opts: { encoding: 'binary' }): Uint8Array;
    writeFile(path: string, data: string | ArrayBufferView): void;
    unlink(path: string): void;
}

export interface OpenSCAD {
    callMain(args: string[]): number;
    FS: OpenSCADFS;
    locateFile?: (path: string, prefix: string) => string;
    onRuntimeInitialized?: () => void;
}

declare function openscadFactory(options?: OpenSCADInitOptions): Promise<OpenSCAD>;

export default openscadFactory;
