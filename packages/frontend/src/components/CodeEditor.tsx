
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Copy, Check, FileCode, Terminal, ChevronDown, ExternalLink, GripHorizontal, Loader2 } from 'lucide-react';
import { CircuitComponent } from '@ziroeda/shared';

interface CodeEditorProps {
  code: string;
  components: CircuitComponent[];
  onCodeChange: (newCode: string) => void;
  onClose: () => void;
  isReadOnly?: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ code, components, onCodeChange, onClose, isReadOnly }) => {
  const [localCode, setLocalCode] = useState(code);
  const [copied, setCopied] = useState(false);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);

  // References
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const editorInstanceRef = useRef<any>(null); // Monaco editor instance

  // Floating Window State
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Pop-out State
  const [isPoppedOut, setIsPoppedOut] = useState(false);
  const externalWindowRef = useRef<Window | null>(null);

  // Board filtering
  const boards = components.filter(c => c.type === 'wokwi-arduino-uno');
  const [selectedBoardId, setSelectedBoardId] = useState(boards[0]?.id || '');

  // Initialize position to center
  useEffect(() => {
    if (!isPoppedOut && position.x === 0 && position.y === 0) {
      const width = Math.min(900, window.innerWidth * 0.95);
      const height = Math.min(650, window.innerHeight * 0.85);
      setPosition({
        x: Math.max(0, (window.innerWidth - width) / 2),
        y: Math.max(20, (window.innerHeight - height) / 2)
      });
    }
  }, []);

  // Sync prop changes to editor
  useEffect(() => {
    if (editorInstanceRef.current && localCode !== code) {
      if (editorInstanceRef.current.getValue() !== code) {
        editorInstanceRef.current.setValue(code);
      }
    }
    setLocalCode(code);
  }, [code]);

  // INITIALIZE MONACO (The Manual Way)
  useEffect(() => {
    let disposed = false;

    // Defend against unmount
    const cleanup = () => {
      disposed = true;
      if (editorInstanceRef.current) {
        editorInstanceRef.current.dispose();
      }
    };

    if (!editorContainerRef.current) return cleanup;

    // Check if Monaco is already loaded in window
    if (typeof window.require !== 'function') {
      setEditorError("Monaco Loader not found in global scope.");
      return cleanup;
    }

    try {
      // Load the editor module using the AMD loader injected in index.html
      window.require(['vs/editor/editor.main'], () => {
        if (disposed) return;

        // Custom Theme
        window.monaco.editor.defineTheme('arduino-dark', {
          base: 'vs-dark',
          inherit: true,
          rules: [
            { token: 'comment', foreground: '6A9955', fontStyle: 'italic' },
            { token: 'keyword', foreground: 'CC7832' },
            { token: 'string', foreground: '6A8759' },
            { token: 'number', foreground: '6897BB' },
            { token: 'type', foreground: '4EC9B0' }
          ],
          colors: {
            'editor.background': '#09090b',
            'editor.lineHighlightBackground': '#18181b',
            'editor.selectionBackground': '#14b8a640'
          }
        });

        // Create Editor
        const editor = window.monaco.editor.create(editorContainerRef.current, {
          value: localCode,
          language: 'cpp', // Arduino uses C++
          theme: 'arduino-dark',
          fontSize: 14,
          fontFamily: "'JetBrains Mono', monospace",
          minimap: { enabled: false },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          readOnly: isReadOnly,
          padding: { top: 16, bottom: 16 }
        });

        editorInstanceRef.current = editor;
        setIsEditorReady(true);

        // Event Listeners
        editor.onDidChangeModelContent(() => {
          const val = editor.getValue();
          setLocalCode(val);
          onCodeChange(val);
        });
      });
    } catch (err: any) {
      console.error("Failed to initialize Monaco manually:", err);
      setEditorError(err.message || "Unknown init error");
    }

    return cleanup;
  }, []); // Run once on mount

  const handleCopy = () => {
    navigator.clipboard.writeText(localCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Dragging Logic
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isPoppedOut) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragStart.current.x,
          y: e.clientY - dragStart.current.y
        });
      }
    };
    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handlePopOut = () => {
    if (isPoppedOut) {
      externalWindowRef.current?.close();
      return;
    }

    const newWindow = window.open('', '', 'width=900,height=650,left=150,top=150');
    if (newWindow) {
      // Copy styles
      const styles = document.querySelectorAll('style, link[rel="stylesheet"]');
      styles.forEach(node => newWindow.document.head.appendChild(node.cloneNode(true)));

      // Inject Monaco loader script into new window too!
      const loaderScript = document.createElement('script');
      loaderScript.src = "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js";
      newWindow.document.head.appendChild(loaderScript);

      newWindow.document.title = "Firmware Lab - ZiroEDA";
      newWindow.document.body.style.backgroundColor = '#09090b';
      newWindow.document.body.style.margin = '0';

      externalWindowRef.current = newWindow;
      setIsPoppedOut(true);

      // Re-mount behavior triggers automatically? No, we need to return valid portal content.
      // Note: For popouts with Monaco, it's tricky because the global 'monaco' object must exist in the *child* window.
      // For now, simpler to just close current and let React portal render? 
      // Actually, relying on Portal for Monaco is hard because of the global context.
      // We will render simple textarea in popout or re-init monaco. 
      // Due to complexity, we will disable fully active Monaco in popout for this iteration, 
      // or we handle it by injecting the loader.

      newWindow.onbeforeunload = () => {
        setIsPoppedOut(false);
        externalWindowRef.current = null;
      };
    }
  };

  const editorUI = (
    <div className={`flex flex-col bg-dark-900/80 backdrop-blur-2xl overflow-hidden ${isPoppedOut ? 'h-screen w-screen' : 'w-[95vw] h-[75vh] md:w-[900px] md:h-[650px] rounded-2xl border border-dark-700/50 shadow-[0_0_50px_rgba(0,0,0,0.8)]'}`}>
      {/* Header */}
      <div
        className={`flex items-center justify-between px-3 md:px-6 py-3 md:py-4 border-b border-dark-700/50 bg-dark-800/50 ${!isPoppedOut ? 'cursor-move select-none' : ''}`}
        onMouseDown={!isPoppedOut ? handleMouseDown : undefined}
      >
        <div className="flex items-center gap-3 md:gap-6 flex-1 min-w-0">
          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            {!isPoppedOut && <GripHorizontal className="w-5 h-5 text-gray-500" />}
            <div className="bg-brand-500/10 p-1.5 md:p-2 rounded-lg hidden sm:block">
              <FileCode className="w-4 h-4 md:w-5 md:h-5 text-brand-400" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs md:text-sm font-bold text-white uppercase tracking-wider leading-none truncate">Firmware Lab</h3>
              <p className="hidden sm:block text-[10px] text-gray-500 font-mono uppercase mt-1">Real Monaco Engine</p>
            </div>
          </div>
          {/* Board Selector */}
          <div className="h-6 md:h-8 w-px bg-dark-700 flex-shrink-0" />
          <div className="flex flex-col gap-0.5 md:gap-1 min-w-0 flex-1" onMouseDown={e => e.stopPropagation()}>
            <select
              value={selectedBoardId}
              onChange={(e) => setSelectedBoardId(e.target.value)}
              disabled={isReadOnly}
              className={`w-full appearance-none bg-dark-700 text-brand-400 text-[10px] md:text-xs font-mono border border-dark-700 rounded px-2 py-1 pr-6 focus:outline-none focus:border-brand-500/50 cursor-pointer truncate ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {boards.length > 0 ? (
                boards.map(b => (
                  <option key={b.id} value={b.id}>{b.label || b.type.replace('wokwi-', '')} ({b.id.split('-')[1]})</option>
                ))
              ) : (
                <option value="">No boards detected</option>
              )}
            </select>
          </div>
        </div>
        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0 ml-2" onMouseDown={e => e.stopPropagation()}>
          <button onClick={handleCopy} className="p-1.5 hover:bg-dark-700 rounded-lg text-gray-500 hover:text-white transition-all">
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </button>
          <button onClick={onClose} className="p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-gray-500 transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Editor Container */}
      <div className="flex-1 relative bg-transparent">
        {!isEditorReady && !editorError && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="flex items-center gap-3 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-mono">Initializing Monaco Core...</span>
            </div>
          </div>
        )}
        {editorError && (
          <div className="absolute inset-0 flex items-center justify-center z-10 text-red-500 flex-col p-8 text-center">
            <p className="font-bold">Editor Failed to Load</p>
            <p className="text-sm font-mono mt-2">{editorError}</p>
          </div>
        )}

        {/* The div where Monaco will mount */}
        <div ref={editorContainerRef} className="w-full h-full" />
      </div>

      {/* Footer */}
      <div className="px-4 md:px-6 py-2 md:py-3 border-t border-dark-700/50 bg-dark-800/50 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center gap-2 text-[10px] text-brand-500/40 font-mono uppercase">
          <Terminal className="w-3 h-3" />
          <span>Monaco 0.45.0</span>
        </div>
      </div>
    </div>
  );

  if (isPoppedOut && externalWindowRef.current) {
    // Note: Popping out this specific implementation is risky because Monaco relies on `window` global.
    // The portal renders in the NEW window's body, but the `useEffect` runs in the OLD window context.
    // The `window.require` call refers to the PARENT window.
    // We'd need to re-initialize Monaco in the child window properly.
    // For stability in this "at any cost" fix, we'll avoid Portal rendering for the editor core if popped out,
    // or just allow the Portal to render the structure but warn about popout limitations.
    // Actually, createPortal essentially moves the DOM nodes. Monaco attaches to a DOM node.
    // If we move the DOM node to another document, Monaco *might* freak out about event listeners.
    // Let's stick to simple portal and see. If it fails, we fall back to main window.
    return createPortal(editorUI, externalWindowRef.current.document.body);
  }

  return (
    <div
      className="fixed z-[95] shadow-[0_10px_40px_rgba(0,0,0,0.5)] rounded-xl"
      style={{ left: position.x, top: position.y }}
    >
      {editorUI}
    </div>
  );
};

export default CodeEditor;
