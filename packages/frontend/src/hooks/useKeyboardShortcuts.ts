import { useEffect } from 'react';

interface KeyboardShortcuts {
    onDelete?: () => void;
    onRotate?: () => void;
    onSave?: () => void;
    onEscape?: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
    onCopy?: () => void;
    onPaste?: () => void;
}

export const useKeyboardShortcuts = (props: KeyboardShortcuts) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore inputs in text fields/textareas
            const target = e.target as HTMLElement;
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) {
                return;
            }

            // Delete / Backspace
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (props.onDelete) {
                    e.preventDefault();
                    props.onDelete();
                }
            }

            // Undo / Redo
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    if (props.onRedo) props.onRedo();
                } else {
                    if (props.onUndo) props.onUndo();
                }
            }
            // Redo typical alternate (Ctrl+Y)
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                if (props.onRedo) props.onRedo();
            }

            // Rotate (R)
            if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                if (props.onRotate) {
                    e.preventDefault();
                    props.onRotate();
                }
            }

            // Save (Ctrl+S)
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                if (props.onSave) {
                    props.onSave();
                }
            }

            // Copy (Ctrl+C)
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
                if (props.onCopy) {
                    // Don't prevent default on inputs, but we already filter valid inputs at start
                    e.preventDefault();
                    props.onCopy();
                }
            }

            // Paste (Ctrl+V)
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
                if (props.onPaste) {
                    e.preventDefault();
                    props.onPaste();
                }
            }

            // Escape
            if (e.key === 'Escape') {
                if (props.onEscape) {
                    // e.preventDefault(); // Don't prevent default, sometimes needed for browser
                    props.onEscape();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [props]);
};
