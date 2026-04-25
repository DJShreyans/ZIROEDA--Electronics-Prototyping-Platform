
// Global type definitions for manual Monaco injection

interface Window {
    monaco: any;
    MonacoEnvironment: any;
}

declare var require: {
    config: (config: any) => void;
    (modules: string[], callback: Function): void;
};
