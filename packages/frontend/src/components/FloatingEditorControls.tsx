import React from 'react';
import { Code, Monitor, Activity } from 'lucide-react';

interface FloatingEditorControlsProps {
    onViewCode: () => void;
    onViewSerialMonitor: () => void;
    onViewLogicAnalyzer: () => void;
    isCodeOpen: boolean;
    isSerialOpen: boolean;
    isLogicAnalyzerOpen: boolean;
}

const FloatingEditorControls: React.FC<FloatingEditorControlsProps> = ({
    onViewCode,
    onViewSerialMonitor,
    onViewLogicAnalyzer,
    isCodeOpen,
    isSerialOpen,
    isLogicAnalyzerOpen
}) => {
    return (
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
            {/* Code Editor Button */}
            <button
                onClick={onViewCode}
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 border ${isCodeOpen
                    ? 'bg-[#00A6FF]/10 border-[#00A6FF]/30 text-[#00A6FF]'
                    : 'bg-[#2D2D2D] border-[#3B3B3B] text-[#949494] hover:text-[#E5E5E5] hover:bg-[#3B3B3B]'
                    }`}
                title="Toggle Code Editor"
            >
                <Code className="w-5 h-5" />
            </button>

            {/* Serial Monitor Button */}
            <button
                onClick={onViewSerialMonitor}
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 border ${isSerialOpen
                    ? 'bg-[#00A6FF]/10 border-[#00A6FF]/30 text-[#00A6FF]'
                    : 'bg-[#2D2D2D] border-[#3B3B3B] text-[#949494] hover:text-[#E5E5E5] hover:bg-[#3B3B3B]'
                    }`}
                title="Toggle Serial Monitor"
            >
                <Monitor className="w-5 h-5" />
            </button>

            {/* Logic Analyzer Button */}
            <button
                onClick={onViewLogicAnalyzer}
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 border ${isLogicAnalyzerOpen
                    ? 'bg-[#00A6FF]/10 border-[#00A6FF]/30 text-[#00A6FF]'
                    : 'bg-[#2D2D2D] border-[#3B3B3B] text-[#949494] hover:text-[#E5E5E5] hover:bg-[#3B3B3B]'
                    }`}
                title="Toggle Logic Analyzer"
            >
                <Activity className="w-5 h-5" />
            </button>
        </div>
    );
};

export default FloatingEditorControls;
