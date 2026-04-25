// Parameters Panel for 3D CAD
// Clean room implementation with slider controls

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { RefreshCcw, Download, ChevronDown, Sliders } from 'lucide-react';
import { ScadParameter } from '../worker/types';

// ============ TYPES ============

interface ParametersPanelProps {
    parameters: ScadParameter[];
    onParameterChange: (name: string, value: ScadParameter['value']) => void;
    onReset: () => void;
}

// ============ SLIDER COMPONENT ============

interface SliderProps {
    param: ScadParameter;
    onChange: (value: number) => void;
}

const ParameterSlider: React.FC<SliderProps> = ({ param, onChange }) => {
    const [localValue, setLocalValue] = useState<number>(param.value as number);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    // Sync local value when param changes externally
    useEffect(() => {
        setLocalValue(param.value as number);
    }, [param.value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        setLocalValue(value);

        // Debounce actual onChange
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            onChange(value);
        }, 150);
    };

    const min = param.min ?? 0;
    const max = param.max ?? 100;
    const step = param.step ?? 1;
    const percentage = ((localValue - min) / (max - min)) * 100;

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#E5E5E5] capitalize">
                    {param.name.replace(/_/g, ' ')}
                </label>
                <span className="text-xs font-mono text-[#00A6FF] bg-[#00A6FF]/10 px-2 py-0.5 rounded">
                    {localValue.toFixed(step < 1 ? 2 : 0)}
                </span>
            </div>
            <div className="relative">
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={localValue}
                    onChange={handleChange}
                    className="w-full h-2 bg-[#3B3B3B] rounded-lg appearance-none cursor-pointer slider-thumb"
                    style={{
                        background: `linear-gradient(to right, #00A6FF ${percentage}%, #3B3B3B ${percentage}%)`,
                    }}
                />
                <div className="flex justify-between text-[10px] text-[#676767] mt-1">
                    <span>{min}</span>
                    <span>{max}</span>
                </div>
            </div>
        </div>
    );
};

// ============ COLOR PICKER ============

interface ColorPickerProps {
    value: string;
    onChange: (color: string) => void;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange }) => {
    const colors = [
        '#00A6FF', '#22C55E', '#EAB308', '#EF4444',
        '#A855F7', '#EC4899', '#06B6D4', '#F97316',
        '#6366F1', '#14B8A6', '#84CC16', '#F43F5E',
    ];

    return (
        <div className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold text-[#676767] uppercase tracking-wider">Model Color</span>
            <div className="flex flex-wrap gap-1">
                {colors.map(color => (
                    <button
                        key={color}
                        onClick={() => onChange(color)}
                        className={`w-5 h-5 rounded-md transition-all ${value === color
                            ? 'ring-1 ring-white ring-offset-1 ring-offset-[#212121] scale-110 z-10'
                            : 'hover:scale-105 hover:z-10'
                            }`}
                        style={{ backgroundColor: color }}
                    />
                ))}
            </div>
        </div>
    );
};

// ============ MAIN COMPONENT ============

const ParametersPanel: React.FC<ParametersPanelProps> = ({
    parameters,
    onParameterChange,
    onReset,
}) => {
    const numericParams = parameters.filter(p => p.type === 'number');

    return (
        <div className="w-full h-full flex flex-col bg-[#212121] border-l border-[#3B3B3B] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#3B3B3B]">
                <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#00A6FF]" />
                    <span className="text-sm font-semibold text-[#E5E5E5]">Parameters</span>
                </div>
                <button
                    onClick={onReset}
                    disabled={parameters.length === 0}
                    className="p-1.5 text-[#949494] hover:text-[#E5E5E5] hover:bg-[#2D2D2D] rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Reset all parameters"
                >
                    <RefreshCcw className="w-4 h-4" />
                </button>
            </div>

            {/* Parameters List */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
                {numericParams.length > 0 ? (
                    <div className="space-y-5">
                        {numericParams.map(param => (
                            <ParameterSlider
                                key={param.name}
                                param={param}
                                onChange={(value) => onParameterChange(param.name, value)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-32 text-center">
                        <Sliders className="w-8 h-8 text-[#3B3B3B] mb-2" />
                        <p className="text-xs text-[#676767]">No parameters available</p>
                        <p className="text-[10px] text-[#3B3B3B] mt-1">Parameters will appear when a model is generated</p>
                    </div>
                )}
            </div>

        </div>
    );
};

export default ParametersPanel;
