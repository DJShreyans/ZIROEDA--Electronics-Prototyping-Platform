import React from 'react';
import {
    Layers,
    Eye,
    EyeOff,
    Box,
    Circle,
    Trash2,
    Settings2,
    Sparkles,
} from 'lucide-react';

// ============ TYPES ============

export interface CADPrimitive {
    id: string;
    type: 'box' | 'cylinder' | 'sphere';
    label: string;
    position: [number, number, number];
    rotation: [number, number, number];
    size: [number, number, number];
    color: string;
    visible: boolean;
    isHole?: boolean;
}

interface ThreeDSidebarProps {
    primitives: CADPrimitive[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onToggleVisibility: (id: string) => void;
}

const ThreeDSidebar: React.FC<ThreeDSidebarProps> = ({
    primitives,
    selectedId,
    onSelect,
    onToggleVisibility,
}) => {
    const solids = primitives.filter(p => !p.isHole);
    const holes = primitives.filter(p => p.isHole);
    const selectedPrimitive = primitives.find(p => p.id === selectedId);

    const getIcon = (type: string) => {
        switch (type) {
            case 'box': return <Box className="w-3 h-3" />;
            case 'cylinder': return <Circle className="w-3 h-3" />;
            case 'sphere': return <Circle className="w-3 h-3" />;
            default: return <Box className="w-3 h-3" />;
        }
    };

    return (
        <div className="h-full flex flex-col bg-dark-900 overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-dark-700">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-semibold text-gray-200">3D Model</span>
            </div>

            {/* Parts List - Top Half */}
            <div className="flex-1 overflow-y-auto border-b border-dark-700">
                <div className="p-3">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Layers className="w-3 h-3" />
                        <span>Parts List</span>
                    </div>

                    {/* Solid Parts */}
                    <div className="mb-3">
                        <div className="text-[9px] text-gray-500 mb-1 px-1">Solid Parts ({solids.length})</div>
                        <div className="space-y-0.5">
                            {solids.map(prim => (
                                <div
                                    key={prim.id}
                                    onClick={() => onSelect(prim.id)}
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all ${selectedId === prim.id
                                            ? 'bg-brand-500/20 border border-brand-500/50'
                                            : 'hover:bg-dark-700 border border-transparent'
                                        }`}
                                >
                                    <div
                                        className="w-4 h-4 rounded flex items-center justify-center text-white"
                                        style={{ backgroundColor: prim.color }}
                                    >
                                        {getIcon(prim.type)}
                                    </div>
                                    <span className="flex-1 text-xs text-gray-300 truncate">{prim.label}</span>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onToggleVisibility(prim.id); }}
                                        className="p-0.5 hover:bg-dark-600 rounded opacity-60 hover:opacity-100"
                                    >
                                        {prim.visible ? <Eye className="w-3 h-3 text-gray-400" /> : <EyeOff className="w-3 h-3 text-gray-500" />}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Cutouts */}
                    <div>
                        <div className="text-[9px] text-gray-500 mb-1 px-1">Cutouts ({holes.length})</div>
                        <div className="space-y-0.5">
                            {holes.map(prim => (
                                <div
                                    key={prim.id}
                                    onClick={() => onSelect(prim.id)}
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all ${selectedId === prim.id
                                            ? 'bg-red-500/20 border border-red-500/50'
                                            : 'hover:bg-dark-700 border border-transparent'
                                        }`}
                                >
                                    <div className="w-4 h-4 rounded flex items-center justify-center border-2 border-red-400 text-red-400">
                                        {getIcon(prim.type)}
                                    </div>
                                    <span className="flex-1 text-xs text-gray-400 truncate">{prim.label}</span>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onToggleVisibility(prim.id); }}
                                        className="p-0.5 hover:bg-dark-600 rounded opacity-60 hover:opacity-100"
                                    >
                                        {prim.visible ? <Eye className="w-3 h-3 text-gray-400" /> : <EyeOff className="w-3 h-3 text-gray-500" />}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Properties - Bottom Half */}
            <div className="flex-1 overflow-y-auto">
                <div className="p-3">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Settings2 className="w-3 h-3" />
                        <span>Properties</span>
                    </div>

                    {selectedPrimitive ? (
                        <div className="space-y-3">
                            {/* Name */}
                            <div>
                                <label className="text-[9px] text-gray-500 uppercase">Name</label>
                                <div className="text-sm text-gray-200 mt-0.5">{selectedPrimitive.label}</div>
                            </div>

                            {/* Type */}
                            <div>
                                <label className="text-[9px] text-gray-500 uppercase">Type</label>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className={`px-2 py-0.5 text-xs rounded ${selectedPrimitive.isHole ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                        {selectedPrimitive.isHole ? 'Cutout' : 'Solid'}
                                    </span>
                                    <span className="text-sm text-gray-300 capitalize">{selectedPrimitive.type}</span>
                                </div>
                            </div>

                            {/* Size */}
                            <div>
                                <label className="text-[9px] text-gray-500 uppercase">Size (mm)</label>
                                <div className="grid grid-cols-3 gap-2 mt-1">
                                    <div className="bg-dark-700 rounded px-2 py-1 text-center">
                                        <div className="text-[8px] text-gray-500">W</div>
                                        <div className="text-xs text-gray-300">{selectedPrimitive.size[0]}</div>
                                    </div>
                                    <div className="bg-dark-700 rounded px-2 py-1 text-center">
                                        <div className="text-[8px] text-gray-500">H</div>
                                        <div className="text-xs text-gray-300">{selectedPrimitive.size[1]}</div>
                                    </div>
                                    <div className="bg-dark-700 rounded px-2 py-1 text-center">
                                        <div className="text-[8px] text-gray-500">D</div>
                                        <div className="text-xs text-gray-300">{selectedPrimitive.size[2]}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Position */}
                            <div>
                                <label className="text-[9px] text-gray-500 uppercase">Position (mm)</label>
                                <div className="grid grid-cols-3 gap-2 mt-1">
                                    <div className="bg-dark-700 rounded px-2 py-1 text-center">
                                        <div className="text-[8px] text-gray-500">X</div>
                                        <div className="text-xs text-gray-300">{selectedPrimitive.position[0]}</div>
                                    </div>
                                    <div className="bg-dark-700 rounded px-2 py-1 text-center">
                                        <div className="text-[8px] text-gray-500">Y</div>
                                        <div className="text-xs text-gray-300">{selectedPrimitive.position[1]}</div>
                                    </div>
                                    <div className="bg-dark-700 rounded px-2 py-1 text-center">
                                        <div className="text-[8px] text-gray-500">Z</div>
                                        <div className="text-xs text-gray-300">{selectedPrimitive.position[2]}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Color */}
                            {!selectedPrimitive.isHole && (
                                <div>
                                    <label className="text-[9px] text-gray-500 uppercase">Color</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div
                                            className="w-6 h-6 rounded border border-dark-600"
                                            style={{ backgroundColor: selectedPrimitive.color }}
                                        />
                                        <span className="text-xs text-gray-400 font-mono">{selectedPrimitive.color}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <Box className="w-8 h-8 mx-auto text-gray-600 mb-2" />
                            <p className="text-xs text-gray-500">Select a part to view properties</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="px-3 py-2 border-t border-dark-700 bg-dark-800/50">
                <p className="text-[9px] text-gray-500 text-center">
                    Ask AI to modify this design
                </p>
            </div>
        </div>
    );
};

export default ThreeDSidebar;
