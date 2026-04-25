import React from 'react';
import { Play, Pause, RotateCcw, Loader2, LayoutGrid } from 'lucide-react';

interface FloatingCanvasControlsProps {
    isSimulating: boolean;
    isPaused?: boolean;
    isCompiling: boolean;
    onSimulate: () => void;
    onReset: () => void;
    isLibraryOpen?: boolean;
    toggleLibrary?: () => void;
}

const FloatingCanvasControls: React.FC<FloatingCanvasControlsProps> = ({
    isSimulating,
    isPaused = false,
    isCompiling,
    onSimulate,
    onReset,
    isLibraryOpen = false,
    toggleLibrary
}) => {
    return (
        <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
            {/* Play/Pause Button */}
            <button
                onClick={onSimulate}
                disabled={isCompiling}
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 border ${isCompiling
                    ? 'bg-[#2D2D2D] text-[#676767] border-[#3B3B3B] cursor-wait'
                    : isSimulating && !isPaused
                        ? 'bg-[#EAB308]/10 border-[#EAB308]/30 text-[#EAB308] hover:bg-[#EAB308]/20'
                        : 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E] hover:bg-[#22C55E]/20'
                    }`}
                title={isCompiling ? "Compiling..." : isSimulating && !isPaused ? "Pause" : isSimulating && isPaused ? "Resume" : "Start Simulation"}
            >
                {isCompiling ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : isSimulating && !isPaused ? (
                    <Pause className="w-4 h-4 fill-current" />
                ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
            </button>


            {/* Reset Button */}
            <button
                onClick={onReset}
                disabled={!isSimulating}
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 border ${isSimulating
                    ? 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/20'
                    : 'bg-[#2D2D2D]/50 text-[#3B3B3B] border-[#3B3B3B]/50 cursor-not-allowed'
                    }`}
                title="Reset Simulation"
            >
                <RotateCcw className="w-4 h-4" />
            </button>
        </div>
    );
};

export default FloatingCanvasControls;
