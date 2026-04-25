
import React, { useState, useEffect, useRef } from 'react';
import ChatInterface from './components/ChatInterface';
import ZiroChatPanel from './components/ZiroChatPanel';
import { useZiroChat, TabType } from './services/ziroAI';
import ZiroedaLogo from './components/ZiroedaLogo';
import Canvas, { CanvasHandle } from './components/Canvas';
import BlueprintCanvas from './components/BlueprintCanvas';
import FabricateCanvas from './components/FabricateCanvas';
import { ThreeDCanvas } from './cad';
import ComponentLibrary from './components/ComponentLibrary';
import UpperToolbar from './components/UpperToolbar';
import FloatingCanvasControls from './components/FloatingCanvasControls';
import FloatingEditorControls from './components/FloatingEditorControls';
import LowerToolbar from './components/LowerToolbar';
import CodeEditor from './components/CodeEditor';
import PropertiesPanel from './components/PropertiesPanel';
import BillOfMaterials from './components/BillOfMaterials';
import SerialMonitor from './components/SerialMonitor';
import LogicAnalyzer from './components/LogicAnalyzer';
import { generateCircuitDesign } from './services/apiClient';
import { ChatMessage, CircuitComponent, WokwiConnection } from '@ziroeda/shared';
import { v4 as uuidv4 } from 'uuid';
import { MessageSquare, Box, ChevronLeft, ChevronRight } from 'lucide-react';

import { auth, authenticateWithToken } from './services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

import { useCircuitHistory } from './hooks/useCircuitHistory';
import { useSimulationRunner } from './hooks/useSimulationRunner';
import { useComponentActions } from './hooks/useComponentActions';
import { saveProject, updateProject, loadProject, fetchProjectVersions, createProjectVersion, ProjectVersion, uploadProjectPreview } from './services/supabase';
import { domToPng } from 'modern-screenshot';

import VersionHistoryPanel from './components/VersionHistoryPanel';
import { ConfirmationModal } from './components/modals/ConfirmationModal';

import { useAutosave } from './hooks/useAutosave';
import ProjectGuard, { InitializationStatus } from './components/ProjectGuard';
import { MAINTENANCE_MODE } from './maintenanceConfig';
import LandingPage from './components/LandingPage';
import AiSynthesisOverlay from './components/AiSynthesisOverlay';

import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Project State
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string>("Untitled Project");
  const [isPublic, setIsPublic] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [initializationStatus, setInitializationStatus] = useState<InitializationStatus>('initializing');

  // Landing Page State
  const [showLanding, setShowLanding] = useState(() => {
    // If there is any parameter in the URL, go straight to the app
    const params = new URLSearchParams(window.location.search);
    return params.toString() === '';
  });

  // Unified Ziro AI Chat - Single AI that adapts based on active tab
  const [suggestedTab, setSuggestedTab] = useState<TabType | undefined>();

  const ziroChat = useZiroChat({
    onStateUpdate: (updates) => {
      // Sync state updates back to the app
      if (updates.circuit) {
        // Update circuit state from AI
        if (updates.circuit.components) {
          setComponents(updates.circuit.components as any);
        }
        if (updates.circuit.connections) {
          setConnections(updates.circuit.connections.map((c: any) => [c.from, c.to, c.color]));
        }
        if (updates.circuit.code) {
          setArduinoCode(updates.circuit.code);
        }
      }
    },
    onSwitchTab: (tab) => {
      setSuggestedTab(tab);
    }
  });



  // Canvas Ref (Moved up for useAutosave)
  const canvasRef = useRef<CanvasHandle>(null);

  // Exit Confirmation State
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const isIntentionalExitRef = useRef(false);

  // Browser Exit Protection (Tab Close & Back Button)
  useEffect(() => {
    // 1. Handle Tab Close / Refresh
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isIntentionalExitRef.current) return;
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    // 2. Handle Back Button (Push State Trap)
    const handlePopState = (e: PopStateEvent) => {
      if (isIntentionalExitRef.current) return;

      // User pressed Back
      e.preventDefault();
      // Show confirmation
      setShowExitConfirm((prev) => {
        if (!prev) {
          // Push state again to "undo" the back navigation effectively checks the trap
          window.history.pushState(null, '', window.location.href);
          return true;
        }
        return prev;
      });
    };

    // Initialize Trap
    window.history.pushState(null, '', window.location.href);

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleLogoClick = () => {
    setShowExitConfirm(true);
  };

  const handleConfirmExit = () => {
    isIntentionalExitRef.current = true;
    window.location.href = 'https://ziroeda.com';
  };

  const capturePreview = async (): Promise<string | null> => {
    if (!projectId) return null;
    const node = canvasRef.current?.getContainer();
    if (!node) return null;

    try {
      const dataUrl = await domToPng(node, {
        scale: 1, // Keep scale at 1 to prevent double-scaling of text
        features: {
          // This feature is unique to modern-screenshot
          // It removes hidden elements which sometimes mess up layout calculations
          removeControlCharacter: true,
        },
        filter: (node: any) => {
          return node.tagName !== 'IFRAME' && !node.classList?.contains('no-screenshot');
        }
      });

      // Convert Data URL to Blob for upload
      const res = await fetch(dataUrl);
      const blob = await res.blob();

      const url = await uploadProjectPreview(projectId, blob);

      if (url) {
        // Explicitly update the project with the new preview URL
        await updateProject(projectId, { preview_url: url });
      }

      return url;

    } catch (error) {
      console.error('Failed to capture preview:', error);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const lastLoadedProjectId = useRef<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 'intro',
    role: 'assistant',
    text: "Hello! I'm Ziro, your expert AI electronics engineer. I can help you design, understand, and build electronic circuits. What can I do for you today?"
  }]);

  // Circuit State
  const [components, setComponents] = useState<CircuitComponent[]>([]);
  const [connections, setConnections] = useState<WokwiConnection[]>([]);
  const [arduinoCode, setArduinoCode] = useState<string>('');
  const [forkedFromId, setForkedFromId] = useState<string | null>(null);

  // Autosave Hook
  const { saveStatus, lastSavedAt } = useAutosave({
    components,
    connections,
    code: arduinoCode,
    user,
    projectId,
    setProjectId,
    projectName,
    messages,
    isPublic,
    isReadOnly,
    initializationStatus,
    forkedFromId,
    capturePreview
  });

  // Hooks
  const { historyIndex, historyLength, saveToHistory, undo, redo, resetHistory } = useCircuitHistory();

  // Sync Project ID to URL to enable reloads/persistence
  useEffect(() => {
    if (projectId) {
      const currentUrl = new URL(window.location.href);
      if (currentUrl.searchParams.get('projectId') !== projectId) {
        currentUrl.searchParams.set('projectId', projectId);
        // Clear prompt if it was there
        currentUrl.searchParams.delete('prompt');
        window.history.replaceState({}, '', currentUrl.toString());
      }
    }
  }, [projectId]);
  const {
    isSimulating,
    isPaused,
    isCompiling,
    simulationPinStates,
    serialOutput,
    toggleSimulation,
    resetSimulation,
    stopSimulation,
    sendSerialInput,
    clearSerialOutput,
    handleComponentEvent,
    getSimulator
  } = useSimulationRunner(components, connections, arduinoCode, (simulator) => {
    canvasRef.current?.updateVisuals(simulator);
  });

  const handleStopSimulation = () => {
    stopSimulation();
    canvasRef.current?.resetVisuals();
  };

  // Auto-reset simulation on edit
  useEffect(() => {
    if (isSimulating) {
      handleStopSimulation();
    }
  }, [components, connections, arduinoCode]);

  // Sync Circuit State to AI Context
  useEffect(() => {
    ziroChat.updateCircuit(components, connections, arduinoCode);
  }, [components, connections, arduinoCode, ziroChat.updateCircuit]);

  // Selection & UI State
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [selectedWireIndex, setSelectedWireIndex] = useState<string | null>(null);

  const handleSelectComponent = (id: string | null) => {
    setSelectedComponentId(id);
    if (id) setSelectedWireIndex(null);
  };

  const handleSelectWire = (index: string | null) => {
    setSelectedWireIndex(index);
    if (index) setSelectedComponentId(null);
  };

  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState<string>("");

  // Panels State
  const [isPropertiesOpen, setIsPropertiesOpen] = useState(false);
  const [isCodeEditorOpen, setIsCodeEditorOpen] = useState(false);
  const [isSerialMonitorOpen, setIsSerialMonitorOpen] = useState(false);
  const [isLogicAnalyzerOpen, setIsLogicAnalyzerOpen] = useState(false);
  const [isBOMOpen, setIsBOMOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [projectVersions, setProjectVersions] = useState<ProjectVersion[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  // Responsive UI State
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Design Mode State (Logic / Circuit / 3D / Fabricate)
  const [activeMode, setActiveMode] = useState<'logic' | 'circuit' | '3d' | 'fabricate'>('circuit');
  const [stlBlob, setStlBlob] = useState<Blob | null>(null);

  // Sync activeMode to ziro chat
  useEffect(() => {
    let tabType: TabType = 'circuit';
    if (activeMode === 'logic') tabType = 'idea';
    else if (activeMode === 'fabricate') tabType = 'fabricate';
    else tabType = activeMode;

    ziroChat.setActiveTab(tabType);
  }, [activeMode, ziroChat.setActiveTab]);

  // FAB Drag State
  const [fabPos, setFabPos] = useState<{ x: number, y: number } | null>(null);
  const dragStartRef = useRef<{ x: number, y: number } | null>(null);
  const isDraggingRef = useRef(false);

  // Canvas Ref
  // Canvas Ref
  // const canvasRef = useRef<CanvasHandle>(null); // Moved up

  // Responsive Initialization
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsLibraryOpen(false); // Default closed on mobile
      } else {
        setIsLibraryOpen(false); // Default closed on desktop as requested
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [canvasResetKey, setCanvasResetKey] = useState(0);

  const {
    addComponent, moveComponent, deleteComponent, deleteWire, rotateComponent,
    flipHorizontal, flipVertical, updateComponent, createConnection,
    copyComponent, pasteComponent
  } = useComponentActions({
    components, setComponents, connections, setConnections, saveToHistory,
    selectedComponentId, setSelectedComponentId: handleSelectComponent,
    selectedWireIndex, setSelectedWireIndex: handleSelectWire,
    setIsPropertiesOpen
  });



  // FAB Touch Handlers
  const handleFabTouchStart = (e: React.TouchEvent) => {
    isDraggingRef.current = false;
    const touch = e.touches[0];
    dragStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleFabTouchMove = (e: React.TouchEvent) => {
    if (!dragStartRef.current) return;
    const touch = e.touches[0];
    const dx = touch.clientX - dragStartRef.current.x;
    const dy = touch.clientY - dragStartRef.current.y;

    // Threshold to prevent accidental drags when clicking
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      isDraggingRef.current = true;
      setFabPos({
        x: touch.clientX - 28, // Center offset (56px / 2)
        y: touch.clientY - 28
      });
    }
  };

  // Wrapper for adding components on mobile to close the drawer
  const handleAddComponent = (type: any) => {
    if (isReadOnly) return;

    // Check if this is a 3D shape (starts with '3d-')
    if (typeof type === 'string' && type.startsWith('3d-')) {
      // Route to 3D canvas
      if ((window as any).__add3DShape) {
        (window as any).__add3DShape(type);
      }
    } else {
      // Regular circuit component
      addComponent(type);
    }

    if (isMobile) setIsLibraryOpen(false);
  };

  // Undo/Redo Handlers
  const handleUndo = () => {
    const state = undo();
    if (state) {
      setComponents(state.components);
      setConnections(state.connections);
    }
  };

  const handleRedo = () => {
    const state = redo();
    if (state) {
      setComponents(state.components);
      setConnections(state.connections);
    }
  };

  // Handle URL Prompt & Project Loading
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prompt = params.get('prompt');
    const urlProjectId = params.get('projectId');
    const token = params.get('token');

    const handleAuth = async () => {
      if (token && initializationStatus === 'initializing') {
        setInitializationStatus('validating');
        try {
          await authenticateWithToken(token);
          // Post-auth redirect to clean URL
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('token');
          window.history.replaceState({}, '', newUrl.toString());
        } catch (error) {
          console.error("Token authentication failed", error);
          setInitializationStatus('unauthorized');
        }
      }
    };

    handleAuth();

    if (prompt && (initializationStatus === 'initializing' || initializationStatus === 'validating')) {
      // 1. Switch to Plan Tab (Idea Canvas)
      setActiveMode('logic');
      ziroChat.setActiveTab('idea');

      // 2. Send the message using the Unified Chat
      // Use setTimeout to ensure the state update propagates before sending
      setTimeout(() => {
        ziroChat.sendMessage(prompt);
      }, 500);

      // Set status to ready so user can see Ziro thinking
      setInitializationStatus('ready');

      // Clean up the URL (remove prompt but keep projectId if needed)
      const newUrl = window.location.pathname + (urlProjectId ? `?projectId=${urlProjectId}` : '');
      window.history.replaceState({}, '', newUrl);
    }

    if (!urlProjectId && !prompt && !token && initializationStatus === 'initializing' && !MAINTENANCE_MODE) {
      window.location.href = 'https://ziroeda.com';
      return;
    }


    const forkId = params.get('fork');

    if (urlProjectId || forkId) {
      const fetchProject = async () => {
        const targetId = urlProjectId || forkId;

        if (!targetId) return;

        try {
          const project = await loadProject(targetId);
          if (project && project.design) {
            setComponents(project.design.components || []);
            setConnections(project.design.connections || []);
            setArduinoCode(project.design.code || '');

            if (forkId) {
              // FORK MODE: Load as new project
              setProjectId(null); // Explicitly null to trigger new save
              setProjectName(`Copy of ${project.name || "Untitled Project"}`);
              setIsPublic(false); // Forks start private
              setIsReadOnly(false); // User owns the new copy
              setForkedFromId(targetId); // Track origin for counting

              // Clean URL immediately
              const newUrl = new URL(window.location.href);
              newUrl.searchParams.delete('fork');
              window.history.replaceState({}, '', newUrl.toString());
            } else {
              // NORMAL LOAD MODE
              setProjectId(targetId);
              setProjectName(project.name || "Untitled Project");
              setIsPublic(project.is_public || false);
              lastLoadedProjectId.current = targetId;

              // Determine Read-Only Status
              if (params.get('readonly') === 'true') {
                setIsReadOnly(true);
              } else if (user && user.uid === project.owner_id) {
                setIsReadOnly(false);
              } else if (project.public_access === 'edit') {
                setIsReadOnly(false);
              } else {
                setIsReadOnly(true);
              }
            }

            // Restore chat history if available
            if (project.chat_history && project.chat_history.length > 0) {
              setMessages(project.chat_history);
            }

            // Add to history
            saveToHistory(project.design.components || [], project.design.connections || []);

            // Success!
            setInitializationStatus('ready');

            // Auto-center the loaded circuit
            setTimeout(() => {
              if (canvasRef.current) {
                canvasRef.current.zoomToFit();
              }
            }, 500);
          } else {
            setInitializationStatus('not-found');
          }
        } catch (error: any) {
          console.error("Failed to load project:", error);
          if (error?.status === 401 || error?.status === 403) {
            setInitializationStatus('unauthorized');
          } else {
            setInitializationStatus('not-found');
          }
        }
      };

      fetchProject();
    }
  }, [user]); // Re-run when user auth state changes

  // Read-only Popup Logic
  const [showReadOnlyMessage, setShowReadOnlyMessage] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('readonly') === 'true') {
      setShowReadOnlyMessage(true);
    }
  }, []);

  const handleForkRedirect = () => {
    // Navigate back to history (Project Detail Page presumably)
    window.history.back();
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = { id: uuidv4(), role: 'user', text };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setLoadingMessage("Ziro is designing your circuit...");
    setIsProcessing(true);

    try {
      // Call service
      const { design } = await generateCircuitDesign(updatedHistory, components, connections);

      if (design.components && design.components.length > 0) {
        setComponents(design.components);
        setConnections(design.connections || []);
        setArduinoCode(design.arduinoCode || '');

        // Update project name if AI suggests one and current name is "Untitled Project"
        if (design.projectName && (projectName === "Untitled Project" || projectName === "")) {
          setProjectName(design.projectName);
        }

        saveToHistory(design.components, design.connections || []);

        // Zoom to fit the new design
        setTimeout(() => {
          if (canvasRef.current) {
            canvasRef.current.zoomToFit();
          }
        }, 500);
      }

      const aiMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        text: design.explanation
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (error: any) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        text: error.message || "I'm sorry, I hit a snag while thinking. Could you try saying that again?",
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = () => {
    if (selectedWireIndex) {
      deleteWire(selectedWireIndex);
    } else {
      deleteComponent();
    }
  };
  const handleClear = () => {
    stopSimulation();
    setComponents([]);
    setConnections([]);
    setArduinoCode('');
    setSelectedComponentId(null);
    setProjectName("Untitled Project");
    setMessages([{
      id: uuidv4(),
      role: 'assistant',
      text: "Canvas cleared! I'm ready for a fresh project. What's the new plan?"
    }]);
    resetHistory();
  };

  const handleSave = async () => {
    if (!user) {
      alert("Please sign in to save your project.");
      return;
    }

    try {
      const projectData = {
        name: projectName,
        description: "Created with ZiroEDA",
        owner_id: user.uid,
        owner_name: user.displayName || "Anonymous",
        is_public: false,
        design: {
          components,
          connections,
          code: arduinoCode
        }
      };

      await saveProject(projectData);
      alert("Project saved successfully!");
    } catch (error) {
      console.error("Failed to save project:", error);
      alert("Failed to save project. See console for details.");
    }
  };

  const handleShare = () => {
    // Repurposing Share for Save temporarily as requested/implied
    handleSave();
  };

  const handleToggleHistory = async () => {
    const newState = !isHistoryOpen;
    setIsHistoryOpen(newState);
    if (newState && projectId) {
      setIsHistoryLoading(true);
      try {
        const versions = await fetchProjectVersions(projectId);
        setProjectVersions(versions);
      } catch (error) {
        console.error("Failed to load versions", error);
      } finally {
        setIsHistoryLoading(false);
      }
    }
  };

  const handleCreateVersion = async (name: string) => {
    if (!projectId) {
      alert("Please save the project first.");
      return;
    }
    try {
      // Trigger Manual Preview Capture
      const previewUrl = await capturePreview();

      const design = {
        components,
        connections,
        code: arduinoCode
      };

      const version = await createProjectVersion(projectId, design, name);
      // If we have a preview, we might want to attach it to the version too, 
      // but current createProjectVersion schema doesn't seemingly take previewUrl args in the func signature
      // (It takes design only).
      // But updateProject (called inside capturePreview) updates the main project pointer.

      setProjectVersions(prev => [version, ...prev]);
      setIsHistoryOpen(false);
      alert("Version created successfully and preview updated!");
    } catch (error) {
      console.error("Failed to create version", error);
      alert("Failed to create version.");
    }
  };

  const handleLoadVersion = (version: ProjectVersion) => {
    if (confirm("Load this version? Unsaved changes to current state will be lost.")) {
      setComponents(version.design.components || []);
      setConnections(version.design.connections || []);
      setArduinoCode(version.design.code || '');
      setIsHistoryOpen(false);
      saveToHistory(version.design.components || [], version.design.connections || []);
    }
  };

  const selectedComponent = components.find(c => c.id === selectedComponentId);

  /* --- Drag and Drop Handling --- */
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isReadOnly) {
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    const componentType = e.dataTransfer.getData('componentType') as any;
    if (!componentType) return;

    // Calculate Drop Position
    if (canvasRef.current) {
      const container = canvasRef.current.getContainer();
      const transform = canvasRef.current.getTransform();

      if (container && transform) {
        const rect = container.getBoundingClientRect();
        const clientX = e.clientX;
        const clientY = e.clientY;

        // Convert to canvas coordinates: (screen - pan) / scale
        const canvasX = (clientX - rect.left - transform.x) / transform.scale;
        const canvasY = (clientY - rect.top - transform.y) / transform.scale;

        // Snap to grid (10px) - Optional but good for UX
        const snappedX = Math.round(canvasX / 10) * 10;
        const snappedY = Math.round(canvasY / 10) * 10;

        addComponent(componentType, snappedX, snappedY);

        // Mobile drawer handling not needed here as drop implies interaction
      }
    }
  };

  // Keyboard Shortcuts
  useKeyboardShortcuts({
    onDelete: () => {
      if (!isSimulating && !isReadOnly) {
        if (selectedWireIndex) deleteWire(selectedWireIndex);
        else if (selectedComponentId) deleteComponent();
      }
    },
    onRotate: () => {
      if (!isSimulating && !isReadOnly && selectedComponentId) {
        rotateComponent();
      }
    },
    onSave: handleSave,
    onEscape: () => {
      setSelectedComponentId(null);
      setSelectedWireIndex(null);
      setIsPropertiesOpen(false);
    },
    onUndo: handleUndo,
    onRedo: handleRedo,
    onCopy: copyComponent,
    onPaste: pasteComponent
  });

  if (showLanding) {
    return <LandingPage onStart={() => setShowLanding(false)} />;
  }

  return (
    <ProjectGuard status={initializationStatus}>
      <div
        className="flex flex-col h-[100dvh] w-screen overflow-hidden bg-dark-900 text-white font-sans relative"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >

        <UpperToolbar
          onHistoryClick={handleToggleHistory}
          onShare={handleShare}
          isReadOnly={isReadOnly}
          onLogoClick={handleLogoClick}
          projectName={projectName}
          onProjectNameChange={setProjectName}
          user={user}
          saveStatus={saveStatus}
          lastSavedAt={lastSavedAt}
          activeMode={activeMode}
          onModeChange={setActiveMode}
        />

        {/* --- MAIN CONTENT ROW (Below Toolbar) --- */}
        <div className="flex-1 flex overflow-hidden bg-dark-900">

          {/* --- DESKTOP: Unified Ziro Chat Sidebar (LEFT) --- */}
          {/* --- LEFT: Chat History Sidebar (Desktop) --- */}
          {activeMode !== 'fabricate' && (
            <div className="hidden md:block w-96 flex-shrink-0 z-30 h-full border-r border-[#27272a] overflow-hidden">
              <ZiroChatPanel
                activeTab={activeMode === 'logic' ? 'idea' : activeMode}
                messages={ziroChat.messages}
                isProcessing={ziroChat.isProcessing}
                currentThinking={ziroChat.currentThinking}
                onSendMessage={ziroChat.sendMessage}
                onSwitchTab={(tab) => {
                  let mode: any = tab;
                  if (tab === 'idea') mode = 'logic';
                  setActiveMode(mode);
                  setSuggestedTab(undefined);
                }}
                suggestedTab={suggestedTab}
              />
            </div>
          )}


          {/* --- CENTER: Canvas Area --- */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#2D2D2D] relative z-10">
            <div className="flex-1 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #2D2D2D 0%, #252525 100%)' }}>
              {/* All tabs are mounted but hidden/shown via CSS - prevents re-renders */}

              {/* Idea Builder Tab - RESTORED */}
              <div className={`absolute inset-0 w-full h-full transition-opacity duration-200 ease-in-out ${activeMode === 'logic' ? 'opacity-100 z-20' : 'opacity-0 z-0 pointer-events-none'}`}>
                <BlueprintCanvas brief={ziroChat.projectState.brief} />
              </div>

              {/* Fabricate Tab */}
              <div className={`absolute inset-0 w-full h-full transition-opacity duration-200 ease-in-out ${activeMode === 'fabricate' ? 'opacity-100 z-20' : 'opacity-0 z-0 pointer-events-none'}`}>
                <FabricateCanvas
                  projectState={ziroChat.projectState}
                  onCapturePreview={capturePreview}
                  stlBlob={stlBlob}
                  chatMessages={ziroChat.messages}
                  isProcessing={ziroChat.isProcessing}
                  currentThinking={ziroChat.currentThinking}
                  onSendMessage={ziroChat.sendMessage}
                />
              </div>




              {/* Circuit Canvas Tab - Always mounted */}
              <div className={`absolute inset-0 w-full h-full transition-opacity duration-200 ease-in-out ${activeMode === 'circuit' ? 'opacity-100 z-20' : 'opacity-0 z-0 pointer-events-none'}`}>
                
                {/* Pro Hackathon: AI Synthesis Overlay */}
                <AiSynthesisOverlay 
                    isActive={ziroChat.isProcessing && activeMode === 'circuit'} 
                    message={ziroChat.currentThinking} 
                />

                <Canvas
                  ref={canvasRef}
                  key={canvasResetKey}
                  components={components}
                  connections={connections}
                  isLoading={isProcessing}
                  loadingMessage={loadingMessage}
                  selectedComponentId={selectedComponentId}
                  onSelectComponent={(id) => {
                    if (id && id === selectedComponentId) {
                      setSelectedComponentId(null);
                      setIsPropertiesOpen(false);
                    } else {
                      setSelectedComponentId(id);
                      if (!id) setIsPropertiesOpen(false);
                    }
                  }}
                  selectedWireIndex={selectedWireIndex}
                  onSelectWire={handleSelectWire}
                  onComponentMove={moveComponent}
                  onDragEnd={() => saveToHistory(components, connections)}
                  onConnectionCreated={createConnection}
                  simulationPinStates={isSimulating ? simulationPinStates : undefined}
                  onComponentEvent={handleComponentEvent}
                  simulator={getSimulator()}
                  isSimulating={isSimulating}
                  isReadOnly={isReadOnly}
                />

                {/* Floating Canvas Controls - Play/Pause & Reset */}
                <FloatingCanvasControls
                  isSimulating={isSimulating}
                  isPaused={isPaused}
                  isCompiling={isCompiling}
                  onSimulate={toggleSimulation}
                  onReset={handleStopSimulation}
                  isLibraryOpen={isLibraryOpen}
                  toggleLibrary={() => setIsLibraryOpen(!isLibraryOpen)}
                />

                {/* Floating Editor Controls - Code & Serial */}
                <FloatingEditorControls
                  onViewCode={() => setIsCodeEditorOpen(prev => !prev)}
                  onViewSerialMonitor={() => setIsSerialMonitorOpen(prev => !prev)}
                  onViewLogicAnalyzer={() => setIsLogicAnalyzerOpen(prev => !prev)}
                  isCodeOpen={isCodeEditorOpen}
                  isSerialOpen={isSerialMonitorOpen}
                  isLogicAnalyzerOpen={isLogicAnalyzerOpen}
                />

                {isPropertiesOpen && selectedComponent && (
                  <PropertiesPanel
                    component={selectedComponent}
                    onUpdate={updateComponent}
                    onClose={() => setIsPropertiesOpen(false)}
                  />
                )}
              </div>

              {/* 3D Design Tab - Always mounted */}
              <div className={`absolute inset-0 ${activeMode === '3d' ? 'visible' : 'invisible pointer-events-none'}`}>
                <ThreeDCanvas
                  className="w-full h-full"
                  scadCode={ziroChat.projectState.cad.scadCode}
                  parameters={ziroChat.projectState.cad.parameters}
                  components={ziroChat.projectState.cad.components}
                  onStlGenerated={setStlBlob}
                />
              </div>
            </div>

            {/* Lower Toolbar - Only for Circuit mode */}
            {activeMode === 'circuit' && (
              <LowerToolbar
                selectedComponentId={selectedComponentId}
                isSimulating={isSimulating}
                selectedWireIndex={selectedWireIndex}
                onDelete={handleDelete}
                onFlipHorizontal={flipHorizontal}
                onRotate={rotateComponent}
                onFlipVertical={flipVertical}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onProperties={() => setIsPropertiesOpen(!isPropertiesOpen)}
                onFitToScreen={() => canvasRef.current?.zoomToFit()}
                canUndo={historyIndex > 0}
                canRedo={historyIndex < historyLength - 1}
                isReadOnly={isReadOnly}
              />
            )}
          </div>

          {/* --- DESKTOP: Library Sidebar (RIGHT) - Only for Circuit mode */}
          {/* --- RIGHT: Component Library Sidebar --- */}
          {activeMode === 'circuit' && (
            <div
              className={`flex-shrink-0 z-30 h-full border-l border-[#3B3B3B] bg-[#212121] transition-all duration-300 ease-in-out relative ${isLibraryOpen ? 'w-80' : 'w-0'}`}
            >
              {/* Toggle Tab (Outside Left) */}
              <button
                onClick={() => setIsLibraryOpen(!isLibraryOpen)}
                className="absolute left-0 -translate-x-full top-1/2 -translate-y-1/2 w-3 h-12 bg-[#212121] border border-[#3B3B3B] border-r-0 rounded-l-md flex items-center justify-center cursor-pointer hover:bg-[#3B3B3B] hover:text-white text-[#949494] transition-colors shadow-[-4px_0_15px_rgba(0,0,0,0.3)] z-50"
                title={isLibraryOpen ? "Collapse Library" : "Expand Library"}
              >
                {isLibraryOpen ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
              </button>

              <div className="w-80 h-full overflow-hidden">
                <ComponentLibrary
                  onAddComponent={handleAddComponent}
                  activeMode={activeMode}
                  isOpen={isLibraryOpen}
                />
              </div>
            </div>
          )}

          {isHistoryOpen && (
            <VersionHistoryPanel
              versions={projectVersions}
              onCreateVersion={handleCreateVersion}
              onLoadVersion={handleLoadVersion}
              isLoading={isHistoryLoading}
              onClose={() => setIsHistoryOpen(false)}
              isReadOnly={isReadOnly}
            />
          )}

          {/* Read Only Modal */}
          <ConfirmationModal
            isOpen={showReadOnlyMessage}
            onClose={() => setShowReadOnlyMessage(false)}
            onConfirm={handleForkRedirect}
            title="Read Only Mode"
            message="You are in Read-Only mode. Only simulation features are active. To edit this project, please go back to the project details page and fork it from there."
            confirmText="Go Back"
            cancelText="Stay in Read Only"
            type="info"
          />

          {/* Exit Confirmation Modal */}
          <ConfirmationModal
            isOpen={showExitConfirm}
            onClose={() => setShowExitConfirm(false)}
            onConfirm={async () => {
              // Trigger final preview capture on exit
              // We can also trigger a manual save here if needed, but autosave usually handles it.
              // Let's assume safely that we are capturing state.
              await capturePreview();
              handleConfirmExit();
            }}
            title="Save & Exit?"
            message="We'll save your latest changes and capture a preview before taking you back to the dashboard."
            confirmText="Save & Exit"
            cancelText="Stay"
            type="info" // Changed from warning to info to be less "scary"
          />

          {/* --- MOBILE: Chat Drawer (from Left) --- */}
          <div className={`fixed inset-0 z-50 md:hidden transition-all duration-300 ease-in-out ${isMobileChatOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}>
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
              onClick={() => setIsMobileChatOpen(false)}
            />
            {/* Drawer Panel */}
            <div className={`absolute left-0 top-0 bottom-0 w-[90%] bg-dark-900 border-r border-dark-700 shadow-2xl transition-transform duration-300 ease-in-out ${isMobileChatOpen ? 'translate-x-0' : '-translate-x-full'}`}>
              <ZiroChatPanel
                activeTab={activeMode === 'logic' ? 'idea' : activeMode}
                messages={ziroChat.messages}
                isProcessing={ziroChat.isProcessing}
                currentThinking={ziroChat.currentThinking}
                onSendMessage={ziroChat.sendMessage}
                onSwitchTab={(tab) => {
                  let mode: any = tab;
                  if (tab === 'idea') mode = 'logic';
                  setActiveMode(mode);
                  setSuggestedTab(undefined);
                }}
                suggestedTab={suggestedTab}
              />
            </div>
          </div>

          {/* --- MOBILE: Draggable Chat FAB --- */}
          <button
            className={`md:hidden fixed z-40 w-14 h-14 bg-dark-900/80 backdrop-blur-md rounded-full shadow-[0_0_20px_rgba(20,184,166,0.3)] border border-white/10 flex items-center justify-center text-white active:scale-95 transition-transform ${isMobileChatOpen ? 'hidden' : 'block'}`}
            style={{
              left: fabPos ? fabPos.x : '20px',
              top: fabPos ? fabPos.y : undefined,
              bottom: fabPos ? undefined : '100px', // Position above the lower toolbar
              touchAction: 'none' // Prevent scrolling while dragging
            }}
            onTouchStart={handleFabTouchStart}
            onTouchMove={handleFabTouchMove}
            onClick={() => { if (!isDraggingRef.current) setIsMobileChatOpen(true); }}
          >
            <ZiroedaLogo className="w-8 h-8" />
            {/* Notification dot if processing */}
            {isProcessing && (
              <span className="absolute top-0 right-0 w-3 h-3 bg-brand-500 rounded-full animate-bounce" />
            )}
          </button>

        </div>
        {/* End of MAIN CONTENT ROW */}

        {/* --- GLOBAL OVERLAYS --- */}

        {isCodeEditorOpen && (
          <CodeEditor
            code={arduinoCode}
            components={components}
            onCodeChange={(newCode) => setArduinoCode(newCode)}
            onClose={() => setIsCodeEditorOpen(false)}
            isReadOnly={isReadOnly}
          />
        )}

        {isBOMOpen && (
          <BillOfMaterials
            components={components}
            onClose={() => setIsBOMOpen(false)}
          />
        )}

        <SerialMonitor
          isOpen={isSerialMonitorOpen}
          onClose={() => setIsSerialMonitorOpen(false)}
          output={serialOutput}
          onSend={sendSerialInput}
          onClear={clearSerialOutput}
          isSimulating={isSimulating}
        />

        <LogicAnalyzer
          isOpen={isLogicAnalyzerOpen}
          onClose={() => setIsLogicAnalyzerOpen(false)}
          pinStates={simulationPinStates}
          isSimulating={isSimulating}
        />

      </div>
    </ProjectGuard>
  );
};

export default App;
