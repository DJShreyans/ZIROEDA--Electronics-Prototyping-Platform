// 3D Model Viewer Component using Three.js
// Clean room implementation with premium UI

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
    OrbitControls,
    GizmoHelper,
    GizmoViewcube,
    Center,
    PerspectiveCamera,
    OrthographicCamera,
    TransformControls
} from '@react-three/drei';
import * as THREE from 'three';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { Loader2, AlertCircle, Grid3X3, Box, Maximize2, MousePointer2 } from 'lucide-react';

// ============ TYPES ============

export interface AssemblyPart {
    id: string;
    name: string;
    blob: Blob;
    visible: boolean;
    position: [number, number, number];
}

interface ModelViewerProps {
    stlBlob: Blob | null;
    assemblyParts?: AssemblyPart[];
    onPartMove?: (id: string, newPos: [number, number, number]) => void;
    isLoading: boolean;
    error: Error | null;
    modelColor?: string;
    onRetry?: () => void;
}

// ============ SUB-COMPONENTS ============

const PartMesh: React.FC<{
    part: AssemblyPart;
    color: string;
    isSelected: boolean;
    onSelect: (id: string) => void;
    onMove: (id: string, pos: [number, number, number]) => void;
}> = ({ part, color, isSelected, onSelect, onMove }) => {
    const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
    const meshRef = useRef<THREE.Mesh>(null);

    useEffect(() => {
        part.blob.arrayBuffer().then((buffer) => {
            const loader = new STLLoader();
            const geom = loader.parse(buffer);
            geom.center(); // Center local geometry
            geom.computeVertexNormals();
            setGeometry(geom);
        });
    }, [part.blob]);

    if (!geometry) return null;

    return (
        <>
            {isSelected && (
                <TransformControls
                    object={meshRef}
                    mode="translate"
                    translationSnap={1}
                    space="world"
                    onObjectChange={(e: any) => {
                        if (meshRef.current) {
                            const { x, y, z } = meshRef.current.position;
                            onMove(part.id, [x, y, z]);
                        }
                    }}
                />
            )}
            <mesh
                ref={meshRef}
                position={part.position}
                geometry={geometry}
                rotation={[-Math.PI / 2, 0, 0]}
                castShadow
                receiveShadow
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect(part.id);
                }}
            >
                <meshStandardMaterial
                    color={isSelected ? '#00A6FF' : color} // Model blue when selected
                    emissive={isSelected ? '#00A6FF' : '#000000'}
                    emissiveIntensity={isSelected ? 0.2 : 0}
                    metalness={0.6}
                    roughness={0.3}
                />
            </mesh>
        </>
    );
};

// ============ 3D SCENE ============

interface SceneProps {
    geometry: THREE.BufferGeometry | null; // For Monolith mode
    assemblyParts?: AssemblyPart[];        // For Assembly mode
    onPartMove?: (id: string, pos: [number, number, number]) => void;
    color: string;
    isOrthographic: boolean;
    showGrid: boolean;
}

const ModelScene: React.FC<SceneProps> = ({
    geometry,
    assemblyParts,
    onPartMove,
    color,
    isOrthographic,
    showGrid
}) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    return (
        <>
            {isOrthographic ? (
                <OrthographicCamera makeDefault position={[-100, 100, 100]} zoom={3} near={0.1} far={1000} />
            ) : (
                <PerspectiveCamera makeDefault position={[120, 80, 120]} fov={45} near={0.1} far={1000} />
            )}

            <Center top>
                <ambientLight intensity={0.8} />
                <directionalLight position={[5, 5, 5]} intensity={1.2} castShadow />
                <directionalLight position={[-5, 5, 5]} intensity={0.2} />
                <directionalLight position={[-5, 5, -5]} intensity={0.2} />
                <directionalLight position={[0, 5, 0]} intensity={0.2} />
                <directionalLight position={[-5, -5, -5]} intensity={0.6} />

                {/* Render Monolith OR Assembly */}
                {assemblyParts && assemblyParts.length > 0 ? (
                    assemblyParts.map(part => (
                        part.visible && (
                            <PartMesh
                                key={part.id}
                                part={part}
                                color={color}
                                isSelected={selectedId === part.id}
                                onSelect={setSelectedId}
                                onMove={(id, pos) => onPartMove?.(id, pos)}
                            />
                        )
                    ))
                ) : geometry && (
                    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
                        <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} envMapIntensity={0.3} />
                    </mesh>
                )}
            </Center>

            {showGrid && (
                <gridHelper args={[200, 20, '#5A5A5A', '#3B3B3B']} position={[0, 0.1, 0]} />
            )}

            <OrbitControls makeDefault enableDamping dampingFactor={0.05} />

            <GizmoHelper alignment="bottom-right" margin={[80, 90]}>
                <GizmoViewcube />
            </GizmoHelper>
        </>
    );
};

// ============ LOADING , ERROR, EMPTY STATES (Keep existing) ============
const LoadingState: React.FC<{ message?: string }> = ({ message = 'Rendering...' }) => (
    <div className="absolute inset-0 flex items-center justify-center bg-[#3B3B3B]/80 backdrop-blur-sm z-10">
        <div className="flex flex-col items-center gap-3">
            <div className="relative">
                <Loader2 className="w-8 h-8 text-[#00A6FF] animate-spin" />
                <div className="absolute inset-0 w-8 h-8 rounded-full bg-[#00A6FF]/20 animate-ping" />
            </div>
            <p className="text-sm font-medium text-[#E5E5E5]/70">{message}</p>
        </div>
    </div>
);

const ErrorState: React.FC<{ error: Error, onRetry?: () => void }> = ({ error, onRetry }) => (
    <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
        <div className="relative">
            <div className="absolute inset-0 animate-ping rounded-full bg-[#00A6FF]/20" />
            <AlertCircle className="w-8 h-8 text-[#00A6FF]" />
        </div>
        <div className="text-center">
            <p className="text-sm font-medium text-[#00A6FF]">Compilation Error</p>
            <p className="mt-1 text-xs text-[#E5E5E5]/60 max-w-xs">{error.message || 'Failed to compile the model'}</p>
        </div>
        {onRetry && (
            <button onClick={onRetry} className="px-4 py-2 text-sm font-medium text-white bg-[#00A6FF] hover:bg-[#0085CC] rounded-lg transition-colors">
                Ask Ziro to Fix
            </button>
        )}
    </div>
);

const EmptyState: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full gap-4 p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#00A6FF]/10 border border-[#00A6FF]/30 flex items-center justify-center">
            <Box className="w-8 h-8 text-[#00A6FF]" />
        </div>
        <div>
            <p className="text-lg font-semibold text-[#E5E5E5]">No Model Yet</p>
            <p className="mt-1 text-sm text-[#676767] max-w-xs">Describe what you want to create in the chat, and Ziro will generate the 3D model.</p>
        </div>
    </div>
);

// ============ MAIN COMPONENT ============

const ModelViewer: React.FC<ModelViewerProps> = ({
    stlBlob,
    assemblyParts,
    onPartMove,
    isLoading,
    error,
    modelColor = '#00A6FF',
    onRetry,
}) => {
    const [isOrthographic, setIsOrthographic] = useState(true);
    const [showGrid, setShowGrid] = useState(false);

    // Parse Monolith STL blob into geometry (cached)
    const geometry = useMemo(() => {
        if (!stlBlob) return null;
        return new Promise<THREE.BufferGeometry>((resolve) => {
            stlBlob.arrayBuffer().then((buffer) => {
                const loader = new STLLoader();
                const geom = loader.parse(buffer);
                geom.center();
                geom.computeVertexNormals();
                resolve(geom);
            });
        });
    }, [stlBlob]);

    const [loadedGeometry, setLoadedGeometry] = useState<THREE.BufferGeometry | null>(null);

    React.useEffect(() => {
        if (geometry) {
            geometry.then(setLoadedGeometry);
        } else {
            setLoadedGeometry(null);
        }
    }, [geometry]);

    const hasContent = loadedGeometry || (assemblyParts && assemblyParts.length > 0);

    return (
        <div className="relative w-full h-full overflow-hidden bg-[#3B3B3B]">
            {/* Toolbar */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                <div className="flex rounded-lg overflow-hidden border border-[#5A5A5A] bg-[#2D2D2D]/80 backdrop-blur-sm">
                    <button onClick={() => setIsOrthographic(true)} className={`px-3 py-1.5 text-xs font-medium transition-colors ${isOrthographic ? 'bg-[#00A6FF] text-white' : 'text-[#949494] hover:text-white'}`}>Ortho</button>
                    <button onClick={() => setIsOrthographic(false)} className={`px-3 py-1.5 text-xs font-medium transition-colors ${!isOrthographic ? 'bg-[#00A6FF] text-white' : 'text-[#949494] hover:text-white'}`}>Persp</button>
                </div>
            </div>

            {/* Canvas or States */}
            {error ? (
                <ErrorState error={error as any} onRetry={onRetry} />
            ) : !hasContent && !isLoading ? (
                <EmptyState />
            ) : (
                <Canvas className="w-full h-full">
                    <color attach="background" args={['#3B3B3B']} />
                    <ModelScene
                        geometry={loadedGeometry}
                        assemblyParts={assemblyParts}
                        onPartMove={onPartMove}
                        color={modelColor}
                        isOrthographic={isOrthographic}
                        showGrid={showGrid}
                    />
                </Canvas>
            )}

            {isLoading && <LoadingState message={assemblyParts ? "Building assembly..." : "Compiling model..."} />}
        </div>
    );
};

export default ModelViewer;
