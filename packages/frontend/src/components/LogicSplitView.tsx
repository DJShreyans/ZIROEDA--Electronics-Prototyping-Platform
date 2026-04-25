
import React, { useState, useCallback } from 'react';
import FunctionalDiagramCanvas from './FunctionalDiagramCanvas';
import ComponentBlocksCanvas from './ComponentBlocksCanvas';
import { GripVertical, ArrowRight } from 'lucide-react';

interface LogicSplitViewProps {
    className?: string;
}

const LogicSplitView: React.FC<LogicSplitViewProps> = ({ className = '' }) => {
    // Resizable panel state
    const [leftPanelWidth, setLeftPanelWidth] = useState(50); // percentage
    const [isDragging, setIsDragging] = useState(false);

    // Resize handlers
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!isDragging) return;
        const container = e.currentTarget as HTMLDivElement;
        const containerRect = container.getBoundingClientRect();
        const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
        setLeftPanelWidth(Math.max(25, Math.min(75, newWidth)));
    }, [isDragging]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    return (
        <div
            className={`flex h-full ${className}`}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            {/* LEFT: Functional Block Diagram Canvas */}
            <div
                style={{ width: `${leftPanelWidth}%` }}
                className="h-full border-r border-dark-700 overflow-hidden"
            >
                <FunctionalDiagramCanvas />
            </div>

            {/* Resize Handle */}
            <div
                className={`w-2 flex-shrink-0 bg-dark-700 hover:bg-brand-500/50 cursor-col-resize flex items-center justify-center transition-colors relative ${isDragging ? 'bg-brand-500/50' : ''
                    }`}
                onMouseDown={handleMouseDown}
            >
                <GripVertical className="w-3 h-3 text-gray-500" />

                {/* Arrow indicator */}
                <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-dark-800 rounded-full p-1 border border-dark-600">
                    <ArrowRight className="w-3 h-3 text-brand-400" />
                </div>
            </div>

            {/* RIGHT: Component Blocks Canvas */}
            <div
                style={{ width: `${100 - leftPanelWidth}%` }}
                className="h-full overflow-hidden"
            >
                <ComponentBlocksCanvas />
            </div>
        </div>
    );
};

export default LogicSplitView;
