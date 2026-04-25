import React, { useEffect, useState } from 'react';
import { CircuitComponent } from '@ziroeda/shared';

interface IRObstacleSensorOverlayProps {
    components: CircuitComponent[];
    layout: Record<string, { x: number; y: number }>;
    selectedId: string | null;
    zoom: number;
    onComponentEvent?: (id: string, name: string, detail: any) => void;
}

export const IRObstacleSensorOverlay: React.FC<IRObstacleSensorOverlayProps> = ({ components, layout, selectedId, zoom, onComponentEvent }) => {
    // Find IR Sensor (selected or just visible? Usually selected to avoid clutter, or always if active)
    // Flame sensor logic uses 'selectedId'. Let's follow that pattern.
    const sensor = components.find(c => c.id === selectedId && c.type === 'wokwi-ir-obstacle-sensor');

    // Default start position (Object starts far away)
    const [offset, setOffset] = useState({ x: 0, y: -100 });
    const [isDragging, setIsDragging] = useState(false);

    const SENSOR_RADIUS = 20; 
    const MAX_DISTANCE_PX = 150; 
    const DETECTION_THRESHOLD = 50; 

    useEffect(() => {
        if (!isDragging) return;

        const handleWindowMouseMove = (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            const scale = 1 / zoom;
            setOffset(prev => ({
                x: prev.x + e.movementX * scale,
                y: prev.y + e.movementY * scale
            }));
        };

        const handleWindowMouseUp = () => {
            setIsDragging(false);
        };

        window.addEventListener('mousemove', handleWindowMouseMove);
        window.addEventListener('mouseup', handleWindowMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleWindowMouseMove);
            window.removeEventListener('mouseup', handleWindowMouseUp);
        };
    }, [isDragging, zoom]);

    // Calculation Logic
    // Sensor "Center" relative to component (approximate for typical module)
    const centerX = 40; 
    const centerY = 20; 
    const dx = offset.x - centerX;
    const dy = offset.y - centerY;
    const pixelDistance = Math.sqrt(dx * dx + dy * dy);

    // Logic: 
    // Normalized Distance (0.0 to 1.0)
    // 0 = Touching, 1 = Max Range
    const normalizedDistance = Math.min(1, Math.max(0, (pixelDistance - SENSOR_RADIUS) / MAX_DISTANCE_PX));
    
    // Check detection (Active LOW logic handled in Mappings, here we just send distance)
    // But for visual feedback we calculate it locally too
    const isDetected = pixelDistance < DETECTION_THRESHOLD;

    useEffect(() => {
        if (!sensor || !onComponentEvent) return;

        // Fire 'input' event with normalized distance/value
        // Scale to 0-1000 or 0-1 as per previous logic. 
        // My Mappings logic handles 0-1 for small values or 0-1000. Let's send 0-1 float.
        onComponentEvent(sensor.id, 'input', { value: normalizedDistance });
        
        if (isDetected) {
            // Also fire mousedown/up for "Click" logic compatibility if user clicks nearby
            // But 'input' covers the distance check.
            // onComponentEvent(sensor.id, 'mousedown', {}); 
        }

    }, [normalizedDistance, sensor, onComponentEvent, isDetected]);


    if (!sensor) return null;

    const pos = layout[sensor.id] || { x: 0, y: 0 };

    // Visual Status
    let statusColor = '#32b8c6'; // Safe/Clear (Blue)
    let statusText = 'CLEAR';
    if (isDetected) {
        statusColor = '#ff4444'; // Detected (Red)
        statusText = 'DETECTED';
    }

    return (
        <g transform={`translate(${pos.x}, ${pos.y})`}>
            {/* Detection Zone (Visual) */}
            <circle
                cx={centerX} cy={centerY} r={DETECTION_THRESHOLD}
                fill={isDetected ? "rgba(255, 68, 68, 0.1)" : "transparent"}
                stroke={statusColor}
                strokeWidth={isDetected ? 2 : 1}
                strokeDasharray="4 2"
                style={{ pointerEvents: 'none', transition: 'all 0.3s ease' }}
            />

            {/* Range Limit (Visual) */}
            <circle
                cx={centerX} cy={centerY} r={MAX_DISTANCE_PX + SENSOR_RADIUS}
                fill="none"
                stroke={statusColor}
                strokeWidth={0.5}
                strokeOpacity={0.3}
                style={{ pointerEvents: 'none', transition: 'all 0.3s ease' }}
            />

            {/* Info Panel HUD */}
            <foreignObject x={-200} y={-100} width={140} height={60} style={{ pointerEvents: 'none' }}>
                <div className="flex flex-col p-2 rounded-lg border backdrop-blur-md shadow-lg transition-colors duration-300"
                    style={{
                        backgroundColor: 'rgba(15, 15, 35, 0.85)',
                        borderColor: statusColor,
                        fontFamily: 'monospace'
                    }}>
                    <div className="flex justify-between items-center border-b border-white/10 pb-1 mb-1">
                        <span style={{ color: statusColor, fontWeight: 'bold', fontSize: '10px' }}>{statusText}</span>
                        <span className="text-[10px] text-gray-400">{(normalizedDistance * 100).toFixed(0)}%</span>
                    </div>
                     <div className="grid grid-cols-2 gap-1 text-[9px]">
                        <div className="text-gray-500">OUTPUT</div>
                        <div style={{ color: isDetected ? '#ff4444' : '#32b8c6', fontWeight: 'bold' }}>
                            {isDetected ? 'LOW' : 'HIGH'}
                        </div>
                    </div>
                </div>
            </foreignObject>

            {/* Draggable Object (Hand Icon / Box) */}
            <g
                transform={`translate(${offset.x}, ${offset.y})`}
                style={{ cursor: isDragging ? 'none' : 'grab', pointerEvents: 'auto' }}
                onMouseDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setIsDragging(true);
                }}
            >
                {/* Hand Icon SVG */}
                 <g transform="translate(-12, -12) scale(1)">
                    <circle cx="12" cy="12" r="20" fill={statusColor} fillOpacity="0.2" stroke={statusColor} />
                    <rect x="0" y="0" width="24" height="24" fill="white" rx="4" opacity="0.9" />
                    {/* Simple marks */}
                    <line x1="6" y1="6" x2="18" y2="18" stroke="black" strokeWidth="2" />
                    <line x1="18" y1="6" x2="6" y2="18" stroke="black" strokeWidth="2" />
                 </g>

                <foreignObject x={-20} y={20} width={40} height={20} style={{ pointerEvents: 'none', opacity: isDragging ? 1 : 0 }}>
                    <div className="bg-black/50 text-white text-[9px] px-1 rounded text-center backdrop-blur">
                        {Math.round(pixelDistance)}px
                    </div>
                </foreignObject>
            </g>
        </g>
    );
};
