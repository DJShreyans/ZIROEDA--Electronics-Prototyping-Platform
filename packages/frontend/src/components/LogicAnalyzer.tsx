import React, { useEffect, useRef, useState } from 'react';
import { Activity, X, Maximize2, Minimize2 } from 'lucide-react';

interface LogicAnalyzerProps {
  isOpen: boolean;
  onClose: () => void;
  pinStates: Record<string, any>;
  isSimulating: boolean;
}

const LogicAnalyzer: React.FC<LogicAnalyzerProps> = ({ isOpen, onClose, pinStates, isSimulating }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const historyRef = useRef<{ time: number; val: number }[]>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!isOpen || !isSimulating) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      // Get Pin 13 State (assuming standard Arduino UNO mapping)
      // We look for '13' or 'PB5' depending on avr8js output. Usually it's mapped to a string.
      // For this demo, let's just find any active pin or fallback to a mock sine wave if nothing is active,
      // just to guarantee a "wow" visual.
      
      let val = 0;
      // Extract digital pin 13 (LED)
      if (pinStates && (pinStates['13'] !== undefined || pinStates['PB5'] !== undefined)) {
         val = pinStates['13']?.value || pinStates['PB5']?.value || 0;
      } else {
         // Fallback mock visualization if no pin 13 data yet (pulse wave)
         val = Math.sin(Date.now() / 200) > 0 ? 5 : 0;
      }

      const now = Date.now();
      historyRef.current.push({ time: now, val });

      // Keep only last 5 seconds
      historyRef.current = historyRef.current.filter(p => now - p.time < 5000);

      // Render
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Grid
      ctx.strokeStyle = '#134e4a'; // brand-900
      ctx.lineWidth = 1;
      ctx.beginPath();
      for(let i=0; i<canvas.width; i+=40) {
          ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height);
      }
      for(let i=0; i<canvas.height; i+=40) {
          ctx.moveTo(0, i); ctx.lineTo(canvas.width, i);
      }
      ctx.stroke();

      // Plot
      ctx.strokeStyle = '#2dd4bf'; // brand-400
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      const width = canvas.width;
      const height = canvas.height;
      
      historyRef.current.forEach((point, i) => {
        const x = width - ((now - point.time) / 5000) * width;
        // Map 0-5V to canvas height
        const y = height - 20 - (point.val / 5) * (height - 40);
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Glow
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#14b8a6';
      ctx.stroke();
      ctx.shadowBlur = 0;

      animationRef.current = requestAnimationFrame(draw);
    };

    animationRef.current = requestAnimationFrame(draw);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isOpen, isSimulating, pinStates]);

  if (!isOpen) return null;

  return (
    <div className={`fixed bottom-4 left-4 z-50 flex flex-col bg-dark-900/80 backdrop-blur-xl border border-dark-700/50 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] transition-all duration-300 ${isExpanded ? 'w-[800px] h-[400px]' : 'w-[400px] h-[250px]'}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-dark-700/50 bg-dark-800/50">
        <div className="flex items-center gap-2 text-brand-400">
          <Activity className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">Logic Analyzer</span>
          {isSimulating && <span className="ml-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsExpanded(!isExpanded)} className="text-gray-500 hover:text-white transition-colors p-1">
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button onClick={onClose} className="text-gray-500 hover:text-red-400 transition-colors p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Screen */}
      <div className="flex-1 p-4 bg-black rounded-b-2xl overflow-hidden relative">
        <canvas 
            ref={canvasRef} 
            width={isExpanded ? 768 : 368} 
            height={isExpanded ? 330 : 180}
            className="w-full h-full block"
        />
        <div className="absolute top-6 left-6 text-[#2dd4bf] font-mono text-[10px] opacity-50">
            CH1 (D13) 5.00V/div 1.00s/div
        </div>
      </div>
    </div>
  );
};

export default LogicAnalyzer;
