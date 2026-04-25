import React, { useState } from 'react';
import { Box, Eye, EyeOff, Trash2, Palette } from 'lucide-react';
import { ScadParameter } from '../worker/types';

interface ComponentListProps {
    components: { id: string; name: string; visible: boolean }[];
    onToggleVisibility: (id: string) => void;
    onDelete: (id: string) => void;
    onSelect: (id: string) => void;
    selectedId: string | null;
    modelColor: string;
    onColorChange: (color: string) => void;
}

const colors = [
    '#00A6FF', '#22C55E', '#EAB308', '#EF4444',
    '#A855F7', '#EC4899', '#06B6D4', '#F97316',
    '#6366F1', '#14B8A6', '#84CC16', '#F43F5E',
];

const ComponentList: React.FC<ComponentListProps> = ({
    components,
    onToggleVisibility,
    onDelete,
    onSelect,
    selectedId,
    modelColor,
    onColorChange
}) => {
    const [showColorGrid, setShowColorGrid] = useState(false);

    return (
        <div className="flex flex-col h-full bg-[#212121]">
            <div className="px-4 py-3 border-b border-[#3B3B3B]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Box className="w-4 h-4 text-[#00A6FF]" />
                        <span className="text-sm font-semibold text-[#E5E5E5]">Components</span>
                    </div>

                    {/* Compact Color Picker Toggle */}
                    <div className="relative">
                        <button
                            onClick={() => setShowColorGrid(!showColorGrid)}
                            className="w-5 h-5 rounded-full border border-white/10 shadow-sm transition-transform hover:scale-110 active:scale-95 flex items-center justify-center overflow-hidden"
                            style={{ backgroundColor: modelColor }}
                            title="Change Model Color"
                        >
                            <div className="w-full h-full bg-black/5 hover:bg-black/0 transition-colors" />
                        </button>

                        {/* Dropdown Color Grid */}
                        {showColorGrid && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setShowColorGrid(false)}
                                />
                                <div className="absolute top-full right-0 mt-2 p-3 bg-[#2D2D2D] border border-[#3B3B3B] rounded-xl shadow-2xl z-20 grid grid-cols-4 gap-2 w-max animate-in fade-in zoom-in-95 duration-150">
                                    {colors.map(color => (
                                        <button
                                            key={color}
                                            onClick={() => {
                                                onColorChange(color);
                                                setShowColorGrid(false);
                                            }}
                                            className={`w-6 h-6 rounded-full transition-all ${modelColor === color
                                                    ? 'ring-2 ring-white ring-offset-2 ring-offset-[#2D2D2D] scale-110'
                                                    : 'hover:scale-110 opacity-80 hover:opacity-100'
                                                }`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
                {components.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 text-center text-[#676767]">
                        <span className="text-xs">No components yet</span>
                    </div>
                ) : (
                    components.map(comp => (
                        <div
                            key={comp.id}
                            className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${selectedId === comp.id ? 'bg-[#00A6FF]/20 border border-[#00A6FF]/30' : 'hover:bg-[#2D2D2D]'}`}
                            onClick={() => onSelect(comp.id)}
                        >
                            <span className="text-sm text-[#E5E5E5] truncate flex-1">{comp.name}</span>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={(e) => { e.stopPropagation(); onToggleVisibility(comp.id); }}
                                    className="p-1 text-[#949494] hover:text-[#E5E5E5] hover:bg-[#3B3B3B] rounded"
                                >
                                    {comp.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onDelete(comp.id); }}
                                    className="p-1 text-[#949494] hover:text-[#EF4444] hover:bg-[#3B3B3B] rounded"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ComponentList;
