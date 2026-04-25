import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ModelViewer from './ModelViewer';
import ParametersPanel from './ParametersPanel';
import ComponentList from './ComponentList';
import { useScadEngine } from '../hooks/useScadEngine';
import { ScadParameter } from '../worker/types';

// ============ TYPES ============

interface CADMessage {
    id: string;
    role: 'user' | 'assistant';
    text: string;
    code?: string;
    parameters?: ScadParameter[];
    timestamp: Date;
}

interface ThreeDCanvasProps {
    className?: string;
    scadCode?: string;
    parameters?: ScadParameter[];
    components?: { id: string; name: string; visible: boolean }[];
    onStlGenerated?: (blob: Blob | null) => void;
}

// ============ DEMO SCAD CODE ============

const DEMO_SCAD_CODE = `// Arduino Enclosure
// ZiroEDA AI Generated

$fn = 32;

// Parameters
width = 90;
depth = 60;
height = 30;
wall_thickness = 2;
corner_radius = 3;

// USB cutout
usb_width = 12;
usb_height = 10;

// Main enclosure
module rounded_box(w, d, h, r) {
    hull() {
        for (x = [r, w-r]) {
            for (y = [r, d-r]) {
                translate([x, y, 0])
                cylinder(h=h, r=r);
            }
        }
    }
}

module enclosure() {
    difference() {
        // Outer shell
        rounded_box(width, depth, height, corner_radius);
        
        // Inner hollow
        translate([wall_thickness, wall_thickness, wall_thickness])
        rounded_box(
            width - 2*wall_thickness, 
            depth - 2*wall_thickness, 
            height, 
            corner_radius - 1
        );
        
        // USB cutout
        translate([width - wall_thickness - 1, (depth - usb_width)/2, wall_thickness + 5])
        cube([wall_thickness + 2, usb_width, usb_height]);
    }
}

enclosure();
`;

const DEMO_PARAMETERS: ScadParameter[] = [
    { name: 'width', type: 'number', value: 90, defaultValue: 90, min: 50, max: 150, step: 5 },
    { name: 'depth', type: 'number', value: 60, defaultValue: 60, min: 40, max: 100, step: 5 },
    { name: 'height', type: 'number', value: 30, defaultValue: 30, min: 15, max: 60, step: 2 },
    { name: 'wall_thickness', type: 'number', value: 2, defaultValue: 2, min: 1, max: 5, step: 0.5 },
    { name: 'corner_radius', type: 'number', value: 3, defaultValue: 3, min: 1, max: 10, step: 1 },
];

// ============ MAIN COMPONENT ============

// Re-initializing canvas to ensure fresh HMR
const ThreeDCanvas: React.FC<ThreeDCanvasProps> = ({
    className = '',
    scadCode: propScadCode,
    parameters: propParameters,
    components: propComponents,
    onStlGenerated
}) => {
    const { compile, isCompiling, output, error } = useScadEngine();

    // Bubble up STL generation
    useEffect(() => {
        onStlGenerated?.(output);
    }, [output, onStlGenerated]);

    // Initialize with props if available, otherwise empty
    const [scadCode, setScadCode] = useState<string>(propScadCode || '// No design generated yet\n');
    const [parameters, setParameters] = useState<ScadParameter[]>(propParameters || []);

    const [modelColor, setModelColor] = useState('#00A6FF');
    const [showSidebar, setShowSidebar] = useState(false);

    // Components State initialized from props
    const [components, setComponents] = useState<{ id: string; name: string; visible: boolean }[]>(propComponents || []);
    const [selectedCompId, setSelectedCompId] = useState<string | null>(null);
    const [deletedCompNames, setDeletedCompNames] = useState<Set<string>>(new Set());

    // Sync with props when they change (e.g. from AI)
    useEffect(() => {
        if (propScadCode) {
            setScadCode(propScadCode);
        }
    }, [propScadCode]);

    // Sync parameters from props or parse from code
    useEffect(() => {
        if (propParameters && propParameters.length > 0) {
            setParameters(propParameters);
        } else if (scadCode && !scadCode.includes('// No design generated yet')) {
            // Fallback: Parse parameters from SCAD code variables
            const vars: ScadParameter[] = [];
            const lines = scadCode.split('\n');

            lines.forEach(line => {
                // Match "var = value;" avoiding special variables like $fn
                const match = line.match(/^\s*([a-zA-Z0-9_]+)\s*=\s*([-+]?[0-9]*\.?[0-9]+)\s*;/);

                if (match && !match[1].startsWith('$') && !match[1].startsWith('show_')) {
                    const name = match[1];
                    const value = parseFloat(match[2]);

                    // Try to find Customizer-style range comment: // [min:max] or // [min:step:max]
                    const rangeMatch = line.match(/\[\s*([-+]?[0-9.]+)\s*:\s*(?:([-+]?[0-9.]+)\s*:\s*)?([-+]?[0-9.]+)\s*\]/);

                    let min = 0, max = value * 2 || 100, step = 1;

                    if (rangeMatch) {
                        if (rangeMatch[3]) { // [min:step:max]
                            min = parseFloat(rangeMatch[1]);
                            step = parseFloat(rangeMatch[2]);
                            max = parseFloat(rangeMatch[3]);
                        } else if (rangeMatch[2]) { // [min:max]
                            min = parseFloat(rangeMatch[1]);
                            max = parseFloat(rangeMatch[2]);
                            step = (max - min) / 20;
                        }
                    } else {
                        // Intelligent defaults if no range provided
                        min = 0; // Most dims are positive
                        max = Math.max(100, value * 1.5);
                        step = value % 1 === 0 ? 1 : 0.5;

                        // Special heuristic for "wall_thickness" etc
                        if (name.includes('thickness') || name.includes('gap')) {
                            max = 10;
                            step = 0.5;
                        }
                    }

                    vars.push({
                        name,
                        type: 'number',
                        value,
                        defaultValue: value,
                        min,
                        max,
                        step
                    });
                }
            });

            if (vars.length > 0) {
                setParameters(vars);
            }
        }
    }, [propParameters, scadCode]);

    useEffect(() => {
        if (propComponents && propComponents.length > 0) {
            setComponents(propComponents);
        } else if (scadCode && !scadCode.includes('// No design generated yet')) {
            // Fallback: Parse modules from code if no explicit components provided
            const moduleRegex = /module\s+([a-zA-Z0-9_]+)\s*\(/g;
            const matches = [...scadCode.matchAll(moduleRegex)];
            const parsedComponents = matches
                .map((m, i) => ({
                    id: `parsed-${i}`,
                    name: m[1],
                    visible: true
                }))
                // Filter out common helpers to reduce noise
                .filter(c => !['rounded_box', 'rounded_cube', 'cylinder_outer', 'hole'].includes(c.name));

            if (parsedComponents.length > 0) {
                setComponents(parsedComponents);
            }
        }
    }, [propComponents, scadCode]);

    // Handle parameter change (local override)
    const handleParameterChange = useCallback((name: string, value: ScadParameter['value']) => {
        setParameters(prev => prev.map(p =>
            p.name === name ? { ...p, value } : p
        ));
    }, []);

    // Filter parameters based on selected component
    const visibleParameters = useMemo(() => {
        if (!selectedCompId) return parameters;
        const selectedComp = components.find(c => c.id === selectedCompId);
        if (!selectedComp) return parameters;

        // "Lid" -> ["lid"]
        const searchTerms = selectedComp.name.toLowerCase().split(/[\s_-]+/).filter(s => s.length > 2);

        if (searchTerms.length === 0) return parameters; // Fallback for very short names

        return parameters.filter(p => {
            const lowerParam = p.name.toLowerCase();
            // Match if param contains ANY significant part of the component name
            // e.g. "Lid" matches "lid_radius", "radius_of_lid", "slide" ? (slide contains lid, a bit fuzzy but okay)
            return searchTerms.some(term => lowerParam.includes(term));
        });
    }, [parameters, selectedCompId, components]);

    // Helper to generate code specific to visibility state
    const generateScadCode = useCallback((baseCode: string, exclusiveCompId: string | null = null) => {
        let modifiedCode = baseCode;

        // Helper to sanitize component names into valid SCAD variable identifiers
        const toSafeVar = (name: string) => name.replace(/[^a-zA-Z0-9_]/g, '_');

        // 1. Inject Visibility Variables
        const activeVars = components.map(c => {
            // If exclusive mode, only show the target. Otherwise follow visible prop.
            const isVisible = exclusiveCompId ? c.id === exclusiveCompId : c.visible;
            return `show_${toSafeVar(c.name)} = ${isVisible};`;
        }).join('\n');

        // Deleted components - force ALL false
        const deletedVars = Array.from(deletedCompNames).map(name =>
            `show_${toSafeVar(name)} = false;`
        ).join('\n');

        modifiedCode = activeVars + "\n" + deletedVars + "\n\n" + modifiedCode;

        // 2. Wrap execution calls with visibility check
        const allNames = new Set([...components.map(c => c.name), ...Array.from(deletedCompNames)]);

        allNames.forEach(name => {
            // Escape name for regex safety (this is for matching the *actual* module name in code)
            const safePattern = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const safeVarName = toSafeVar(name); // Valid variable name for the 'if' check

            // We look for "module Name(" or just "Name("
            const regex = new RegExp(`(module\\s+${safePattern}\\s*\\()|(\\b${safePattern}\\s*\\()`, 'g');

            modifiedCode = modifiedCode.replace(regex, (match, moduleDef, call) => {
                if (moduleDef) return match; // Definition: "module Lid(" -> keep as is
                if (call) return `if (show_${safeVarName}) ${call}`; // Call: "Lid(" -> "if (show_Lid) Lid("
                return match;
            });
        });

        return modifiedCode;
    }, [components, deletedCompNames]);

    // Standard Monolith Compile (runs when code/params change)
    useEffect(() => {
        if (scadCode) {
            // Skip compilation for initial placeholder to avoid "Empty File" errors
            if (scadCode.includes('// No design generated yet')) return;

            const code = generateScadCode(scadCode, null); // Use standard visibility
            compile(code, parameters);
        }
    }, [parameters, scadCode, generateScadCode, compile]);

    // Reset parameters to defaults
    const handleReset = useCallback(() => {
        setParameters(prev => prev.map(p => ({ ...p, value: p.defaultValue ?? p.value })));
    }, []);

    // Download file
    const handleDownload = useCallback((format: 'stl' | 'scad') => {
        if (format === 'stl' && output) {
            const url = URL.createObjectURL(output);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'model.stl';
            a.click();
            URL.revokeObjectURL(url);
        } else if (format === 'scad' && scadCode) {
            const blob = new Blob([scadCode], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'model.scad';
            a.click();
            URL.revokeObjectURL(url);
        }
    }, [output, scadCode]);

    return (
        <div className={`w-full h-full flex bg-[#191A1A] ${className}`}>
            {/* Main Viewer Area */}
            <div className="flex-1 flex flex-col relative min-w-0">

                {/* 3D Viewer */}
                <div className="flex-1 relative">
                    <ModelViewer
                        stlBlob={output}
                        isLoading={isCompiling}
                        error={error}
                        modelColor={modelColor}
                        onRetry={() => {
                            if (scadCode) compile(scadCode, parameters);
                        }}
                    />
                </div>
            </div>

            {/* Right Sidebar (Split View with Toggle Tab) */}
            <div className={`flex-shrink-0 relative z-30 h-full bg-[#212121] border-l border-[#3B3B3B] transition-all duration-300 ease-in-out ${showSidebar ? 'w-80' : 'w-0'}`}>
                {/* Toggle Tab (Outside Left) */}
                <button
                    onClick={() => setShowSidebar(!showSidebar)}
                    className="absolute left-0 -translate-x-full top-1/2 -translate-y-1/2 w-3 h-12 bg-[#212121] border border-[#3B3B3B] border-r-0 rounded-l-md flex items-center justify-center cursor-pointer hover:bg-[#3B3B3B] hover:text-white text-[#949494] transition-colors shadow-[-4px_0_15px_rgba(0,0,0,0.3)] z-50"
                    title={showSidebar ? "Collapse Sidebar" : "Expand Sidebar"}
                >
                    {showSidebar ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                </button>

                <div className="w-80 h-full flex flex-col overflow-hidden">
                    {/* Top Half: Component List */}
                    <div className="flex-1 overflow-hidden border-b border-[#3B3B3B]">
                        <ComponentList
                            components={components}
                            onToggleVisibility={(id) => {
                                setComponents(prev => prev.map(c =>
                                    c.id === id ? { ...c, visible: !c.visible } : c
                                ));
                            }}
                            onDelete={(id) => {
                                const comp = components.find(c => c.id === id);
                                if (comp) {
                                    setDeletedCompNames(prev => new Set(prev).add(comp.name));
                                }
                                setComponents(prev => prev.filter(c => c.id !== id));
                            }}
                            onSelect={setSelectedCompId}
                            selectedId={selectedCompId}
                            modelColor={modelColor}
                            onColorChange={setModelColor}
                        />
                    </div>

                    {/* Bottom Half: Parameters */}
                    <div className="flex-1 overflow-hidden">
                        <ParametersPanel
                            parameters={visibleParameters}
                            onParameterChange={handleParameterChange}
                            onReset={handleReset}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ThreeDCanvas;
