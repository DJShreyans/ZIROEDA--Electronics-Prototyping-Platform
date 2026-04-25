import React, { useEffect, useState } from 'react';
import { Cpu, Zap, Code, LayoutDashboard } from 'lucide-react';

interface AiSynthesisOverlayProps {
    isActive: boolean;
    message: string | null;
}

const AiSynthesisOverlay: React.FC<AiSynthesisOverlayProps> = ({ isActive, message }) => {
    const [dots, setDots] = useState('');

    useEffect(() => {
        if (!isActive) return;
        const interval = setInterval(() => {
            setDots(prev => prev.length >= 3 ? '' : prev + '.');
        }, 500);
        return () => clearInterval(interval);
    }, [isActive]);

    if (!isActive) return null;

    const displayMessage = message || "Synthesizing Architecture";

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-dark-900/80 backdrop-blur-sm overflow-hidden animate-fade-in pointer-events-none">
            {/* Fake PCB Auto-Router Grid */}
            <div className="absolute inset-0 opacity-10"
                style={{
                    backgroundImage: 'linear-gradient(rgba(20, 184, 166, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(20, 184, 166, 0.5) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }}
            />
            
            {/* Scanline Effect */}
            <div className="absolute inset-x-0 h-32 bg-gradient-to-b from-transparent via-brand-500/20 to-brand-500/5 shadow-[0_10px_50px_rgba(20,184,166,0.3)] animate-scanline mix-blend-screen" />

            {/* Central HUD */}
            <div className="relative z-10 flex flex-col items-center p-8 bg-dark-800/90 backdrop-blur-xl border border-brand-500/30 shadow-[0_0_50px_rgba(20,184,166,0.2)] rounded-3xl animate-slide-up">
                
                {/* Rotating Hexagon / Icon */}
                <div className="relative flex items-center justify-center w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-t-2 border-brand-400 rounded-full animate-[spin_3s_linear_infinite]" />
                    <div className="absolute inset-2 border-r-2 border-brand-500/50 rounded-full animate-[spin_2s_linear_infinite_reverse]" />
                    <div className="absolute inset-4 border-b-2 border-brand-600/30 rounded-full animate-[spin_4s_linear_infinite]" />
                    <Cpu className="w-10 h-10 text-brand-400 animate-pulse" />
                </div>

                {/* Status Text */}
                <h2 className="text-xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-brand-500 tracking-widest uppercase mb-2">
                    {displayMessage}{dots}
                </h2>
                
                {/* Simulated Progress Bar */}
                <div className="w-64 h-1 mt-4 bg-dark-700 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 animate-[pulse_1s_ease-in-out_infinite] w-full" style={{
                        transformOrigin: 'left',
                        animation: 'progress 2s ease-in-out infinite alternate',
                    }} />
                </div>
                
                <style>{`
                    @keyframes progress {
                        0% { transform: scaleX(0.1); }
                        100% { transform: scaleX(0.9); }
                    }
                `}</style>

                {/* Technical readouts */}
                <div className="flex gap-4 mt-6 text-[10px] font-mono text-brand-500/60 uppercase">
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Routing Traces</span>
                    <span className="flex items-center gap-1"><LayoutDashboard className="w-3 h-3" /> Placing Components</span>
                    <span className="flex items-center gap-1"><Code className="w-3 h-3" /> Compiling Logic</span>
                </div>
            </div>
        </div>
    );
};

export default AiSynthesisOverlay;
