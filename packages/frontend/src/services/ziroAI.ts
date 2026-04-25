// =====================================================
// ZIRO UNIFIED AI SERVICE
// =====================================================
// 
// Single AI that adapts based on active tab:
// - Same chat history across all tabs
// - AI behavior changes based on which tab you're viewing
//
// =====================================================

// =====================================================
// TYPES
// =====================================================

export type TabType = 'idea' | 'circuit' | '3d' | 'fabricate';

export interface ProjectBrief {
    title: string;
    description: string;
    useCases: string[];
    inputs: string[];
    outputs: string[];
    behavior: string[];
    constraints: string[];
    isReady: boolean;
    consultation?: string;
    hardwarePlatform?: string;
    powerStrategy?: string;
    complexity?: string;
    readme?: string;
}

export interface CircuitComponent {
    id: string;
    type: string;
    x: number;
    y: number;
    rotation: number;
    label?: string;
    attributes?: Record<string, any>;
}

export interface WireConnection {
    from: string;
    to: string;
    color: string;
}

export interface ScadParameter {
    name: string;
    type: 'number' | 'string' | 'boolean';
    value: number | string | boolean;
    defaultValue: number | string | boolean;
    min?: number;
    max?: number;
    step?: number;
    description?: string;
}

export interface CadComponent {
    id: string;
    name: string;
    visible: boolean;
}

export interface ProjectState {
    brief: ProjectBrief;
    projectName: string;
    activeTab: TabType;
    circuit: {
        components: CircuitComponent[];
        connections: WireConnection[];
        code: string;
    };
    cad: {
        scadCode: string;
        parameters: ScadParameter[];
        components: CadComponent[];
    };
    fabricate?: {
        lastExportAt?: string;
        notes?: string;
    };
    lastUpdated: string;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    toolCalls?: ToolCall[];
    timestamp: string;
}

export interface ToolCall {
    id: string;
    name: string;
    args: Record<string, any>;
    status: 'pending' | 'executing' | 'completed' | 'error';
    result?: any;
    error?: string;
}

export interface ZiroResponse {
    response: string;
    toolCalls: ToolCall[];
    stateUpdates: Partial<ProjectState>;
    switchToTab?: TabType;
}

export interface StreamEvent {
    type: 'thinking' | 'tool_call' | 'response' | 'error' | 'done';
    content?: string;
    tool?: string;
    status?: string;
    result?: any;
    stateUpdates?: Partial<ProjectState>;
    switchToTab?: TabType;
    message?: string;
}

// =====================================================
// API CLIENT
// =====================================================

const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

/**
 * Send a message to Ziro (unified AI)
 */
export async function sendChatMessage(
    message: string,
    chatHistory: ChatMessage[],
    projectState: ProjectState
): Promise<ZiroResponse> {
    const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message,
            chatHistory: chatHistory.map(m => ({
                role: m.role,
                content: m.content,
                timestamp: m.timestamp
            })),
            projectState
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(error.details || error.error || 'Failed to send message');
    }

    return response.json();
}

/**
 * Stream a message to Ziro
 */
export async function* streamChatMessage(
    message: string,
    chatHistory: ChatMessage[],
    projectState: ProjectState
): AsyncGenerator<StreamEvent> {
    const response = await fetch(`${API_BASE}/api/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message,
            chatHistory: chatHistory.map(m => ({
                role: m.role,
                content: m.content,
                timestamp: m.timestamp
            })),
            projectState
        })
    });

    if (!response.ok) {
        throw new Error('Failed to stream message');
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response stream');

    const decoder = new TextDecoder();
    let buffer = '';

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6).trim();
                    if (data) {
                        try {
                            yield JSON.parse(data) as StreamEvent;
                        } catch (e) {
                            console.error('Parse error:', e);
                        }
                    }
                }
            }
        }
    } finally {
        reader.releaseLock();
    }
}

// =====================================================
// HELPERS
// =====================================================

export function createInitialProjectState(): ProjectState {
    return {
        brief: {
            title: '',
            description: '',
            useCases: [],
            inputs: [],
            outputs: [],
            behavior: [],
            constraints: [],
            isReady: false
        },
        projectName: 'New Project',
        activeTab: 'idea',
        circuit: {
            components: [],
            connections: [],
            code: ''
        },
        cad: {
            scadCode: '',
            parameters: [],
            components: []
        },
        fabricate: {
            notes: ''
        },
        lastUpdated: new Date().toISOString()
    };
}

export function mergeStateUpdates(
    current: ProjectState,
    updates: Partial<ProjectState>
): ProjectState {
    return {
        ...current,
        ...updates,
        brief: updates.brief ? { ...current.brief, ...updates.brief } : current.brief,
        circuit: updates.circuit ? { ...current.circuit, ...updates.circuit } : current.circuit,
        cad: updates.cad ? { ...current.cad, ...updates.cad } : current.cad,
        fabricate: updates.fabricate ? { ...current.fabricate, ...updates.fabricate } : current.fabricate,
        lastUpdated: new Date().toISOString()
    };
}

// =====================================================
// REACT HOOK - Unified Ziro Chat
// =====================================================

import { useState, useCallback, useRef, useEffect } from 'react';

export interface UseZiroChatOptions {
    onStateUpdate?: (updates: Partial<ProjectState>) => void;
    onSwitchTab?: (tab: TabType) => void;
}

export function useZiroChat(options: UseZiroChatOptions = {}) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [currentThinking, setCurrentThinking] = useState<string | null>(null);

    // Separate chat histories
    const [ideaMessages, setIdeaMessages] = useState<ChatMessage[]>([]);
    const [circuitMessages, setCircuitMessages] = useState<ChatMessage[]>([]);
    const [cadMessages, setCadMessages] = useState<ChatMessage[]>([]);
    const [fabricateMessages, setFabricateMessages] = useState<ChatMessage[]>([]);

    const [projectState, setProjectState] = useState<ProjectState>(createInitialProjectState());

    // Get current messages based on tab
    const messages = getMessagesForTab(projectState.activeTab);

    function getMessagesForTab(tab: TabType) {
        switch (tab) {
            case 'idea': return ideaMessages;
            case 'circuit': return circuitMessages;
            case '3d': return cadMessages;
            case 'fabricate': return fabricateMessages;
            default: return ideaMessages;
        }
    }

    function setMessagesForTab(tab: TabType, update: (prev: ChatMessage[]) => ChatMessage[]) {
        switch (tab) {
            case 'idea': setIdeaMessages(update); break;
            case 'circuit': setCircuitMessages(update); break;
            case '3d': setCadMessages(update); break;
            case 'fabricate': setFabricateMessages(update); break;
        }
    }

    // Send message
    const sendMessage = useCallback(async (text: string) => {
        if (isProcessing) return;

        const currentTab = projectState.activeTab;
        setIsProcessing(true);
        setCurrentThinking('Processing...');

        // Add user message to CURRENT tab
        const userMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'user',
            content: text,
            timestamp: new Date().toISOString()
        };

        setMessagesForTab(currentTab, prev => [...prev, userMessage]);

        // Get the updated history for the API call
        // We use a temporary variable because state update is async
        const currentHistory = [...getMessagesForTab(currentTab), userMessage];

        try {
            // Pass ONLY the current tab's history to the AI
            const stream = streamChatMessage(text, currentHistory, projectState);

            let responseText = '';
            const toolCalls: ToolCall[] = [];
            let stateUpdates: Partial<ProjectState> = {};
            let switchToTab: TabType | undefined;

            for await (const event of stream) {
                switch (event.type) {
                    case 'thinking':
                        setCurrentThinking(event.content || 'Thinking...');
                        break;

                    case 'tool_call':
                        if (event.tool) {
                            toolCalls.push({
                                id: crypto.randomUUID(),
                                name: event.tool,
                                args: {},
                                status: event.status as any || 'completed',
                                result: event.result
                            });
                        }
                        break;

                    case 'response':
                        responseText = event.content || '';
                        if (event.stateUpdates) {
                            stateUpdates = event.stateUpdates;
                        }
                        if (event.switchToTab) {
                            switchToTab = event.switchToTab;
                        }
                        break;

                    case 'error':
                        throw new Error(event.message || 'Unknown error');
                }
            }

            // Add assistant message to CURRENT tab
            const assistantMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: responseText,
                toolCalls,
                timestamp: new Date().toISOString()
            };
            setMessagesForTab(currentTab, prev => [...prev, assistantMessage]);

            // Update state
            if (Object.keys(stateUpdates).length > 0) {
                setProjectState(prev => mergeStateUpdates(prev, stateUpdates));
                options.onStateUpdate?.(stateUpdates);
            }

            // Notify about tab switch suggestion
            if (switchToTab) {
                options.onSwitchTab?.(switchToTab);
            }

        } catch (error: any) {
            const errorMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: `Error: ${error.message}`,
                timestamp: new Date().toISOString()
            };
            setMessagesForTab(currentTab, prev => [...prev, errorMessage]);
        } finally {
            setIsProcessing(false);
            setCurrentThinking(null);
        }
    }, [isProcessing, projectState, options, ideaMessages, circuitMessages, cadMessages, fabricateMessages]);

    // Update active tab (called when user switches tabs)
    const setActiveTab = useCallback((tab: TabType) => {
        setProjectState(prev => ({ ...prev, activeTab: tab }));
    }, []);

    // Update project state from external sources (canvas, etc)
    const updateStateExternal = useCallback((updates: Partial<ProjectState>) => {
        setProjectState(prev => mergeStateUpdates(prev, updates));
    }, []);

    // Update circuit from canvas
    const updateCircuit = useCallback((
        components: any[],
        connections: any[],
        code: string
    ) => {
        setProjectState(prev => ({
            ...prev,
            circuit: {
                components: components.map(c => ({
                    id: c.id,
                    type: c.type,
                    x: c.x || 0,
                    y: c.y || 0,
                    rotation: c.rotation || 0,
                    label: c.label,
                    attributes: c.attributes || {}
                })),
                connections: connections.map((c: any) => ({
                    from: Array.isArray(c) ? c[0] : c.from,
                    to: Array.isArray(c) ? c[1] : c.to,
                    color: Array.isArray(c) ? c[2] : c.color
                })),
                code
            }
        }));
    }, []);

    const clearMessages = useCallback(() => {
        setMessagesForTab(projectState.activeTab, () => []);
    }, [projectState.activeTab]);

    return {
        // State
        isProcessing,
        currentThinking,
        messages, // Returns the messages for the ACTIVE tab
        projectState,

        // Actions
        sendMessage,
        setActiveTab,
        updateStateExternal,
        updateCircuit,
        clearMessages
    };
}

export default {
    sendChatMessage,
    streamChatMessage,
    createInitialProjectState,
    mergeStateUpdates,
    useZiroChat
};
