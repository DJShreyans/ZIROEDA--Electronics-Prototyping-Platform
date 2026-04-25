// =====================================================
// UNIFIED CHAT PANEL - Works across all tabs
// =====================================================
// 
// Premium AI chat interface with:
// - Streaming responses
// - Tool call visualization
// - Tab switching support
// - Project context awareness
//
// =====================================================

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Send,
    Bot,
    User as UserIcon,
    Sparkles,
    Wrench,
    CheckCircle2,
    AlertCircle,
    Loader2,
    ChevronDown,
    Lightbulb,
    Cpu,
    Box,
} from 'lucide-react';
import { useZiroAI, ChatMessage, ToolCall, ProjectState } from '../services/ziroAI';

// ============ PROPS ============

interface UnifiedChatPanelProps {
    className?: string;
    activeTab: 'idea' | 'circuit' | '3d';
    onTabChange: (tab: 'idea' | 'circuit' | '3d') => void;
    components?: any[];
    connections?: any[];
    arduinoCode?: string;
    scadCode?: string;
    projectName?: string;
    onCircuitUpdate?: (components: any[], connections: any[], code: string) => void;
    onScadUpdate?: (code: string, parameters: any[]) => void;
    onProjectNameChange?: (name: string) => void;
}

// ============ MESSAGE COMPONENT ============

interface MessageBubbleProps {
    message: ChatMessage;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isUser = message.role === 'user';

    return (
        <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${isUser
                    ? 'bg-[#3B3B3B]'
                    : 'bg-gradient-to-br from-[#00A6FF] to-[#0085CC]'
                }`}>
                {isUser ? (
                    <UserIcon className="w-4 h-4 text-[#949494]" />
                ) : (
                    <Bot className="w-4 h-4 text-white" />
                )}
            </div>

            {/* Content */}
            <div className={`flex-1 ${isUser ? 'flex flex-col items-end' : ''}`}>
                {/* Tool Calls */}
                {message.toolCalls && message.toolCalls.length > 0 && (
                    <div className="mb-2 space-y-1">
                        {message.toolCalls.map((tc) => (
                            <ToolCallBadge key={tc.id} toolCall={tc} />
                        ))}
                    </div>
                )}

                {/* Message Text */}
                <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser
                            ? 'bg-[#00A6FF] text-white rounded-br-md'
                            : 'bg-[#2D2D2D] text-[#E5E5E5] border border-[#3B3B3B] rounded-bl-md'
                        }`}
                >
                    <FormattedMessage text={message.content} />
                </div>
            </div>
        </div>
    );
};

// ============ TOOL CALL BADGE ============

interface ToolCallBadgeProps {
    toolCall: ToolCall;
}

const ToolCallBadge: React.FC<ToolCallBadgeProps> = ({ toolCall }) => {
    const getToolIcon = (name: string) => {
        if (name.includes('component') || name.includes('wire') || name.includes('arduino')) {
            return <Cpu className="w-3 h-3" />;
        }
        if (name.includes('scad') || name.includes('cad')) {
            return <Box className="w-3 h-3" />;
        }
        if (name.includes('brief') || name.includes('project')) {
            return <Lightbulb className="w-3 h-3" />;
        }
        return <Wrench className="w-3 h-3" />;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/30';
            case 'error': return 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/30';
            case 'executing': return 'text-[#00A6FF] bg-[#00A6FF]/10 border-[#00A6FF]/30';
            default: return 'text-[#676767] bg-[#2D2D2D] border-[#3B3B3B]';
        }
    };

    const formatToolName = (name: string) => {
        return name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };

    return (
        <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium border ${getStatusColor(toolCall.status)}`}>
            {toolCall.status === 'executing' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
            ) : toolCall.status === 'completed' ? (
                <CheckCircle2 className="w-3 h-3" />
            ) : toolCall.status === 'error' ? (
                <AlertCircle className="w-3 h-3" />
            ) : (
                getToolIcon(toolCall.name)
            )}
            <span>{formatToolName(toolCall.name)}</span>
        </div>
    );
};

// ============ FORMATTED MESSAGE ============

interface FormattedMessageProps {
    text: string;
}

const FormattedMessage: React.FC<FormattedMessageProps> = ({ text }) => {
    if (!text) return null;

    const paragraphs = text.split(/\n\n+/);

    return (
        <div className="space-y-2">
            {paragraphs.map((para, pIdx) => {
                // Handle lists
                if (para.includes('\n- ') || para.startsWith('- ')) {
                    const items = para.split(/\n- /).filter(i => i.trim());
                    return (
                        <ul key={pIdx} className="list-disc ml-4 space-y-1">
                            {items.map((item, iIdx) => (
                                <li key={iIdx} className="pl-1">
                                    <InlineFormatter text={item.startsWith('- ') ? item.slice(2) : item} />
                                </li>
                            ))}
                        </ul>
                    );
                }
                return (
                    <p key={pIdx}>
                        <InlineFormatter text={para} />
                    </p>
                );
            })}
        </div>
    );
};

const InlineFormatter: React.FC<{ text: string }> = ({ text }) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`|\n)/g);

    return (
        <>
            {parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
                }
                if (part.startsWith('`') && part.endsWith('`')) {
                    return (
                        <code key={i} className="bg-[#3B3B3B] px-1.5 py-0.5 rounded text-[#00A6FF] font-mono text-xs">
                            {part.slice(1, -1)}
                        </code>
                    );
                }
                if (part === '\n') {
                    return <br key={i} />;
                }
                return part;
            })}
        </>
    );
};

// ============ THINKING INDICATOR ============

interface ThinkingIndicatorProps {
    message?: string;
}

const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({ message = 'Thinking...' }) => (
    <div className="flex gap-3">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00A6FF] to-[#0085CC] flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-white" />
        </div>
        <div className="flex items-center gap-2 px-4 py-3 bg-[#2D2D2D] rounded-2xl rounded-bl-md border border-[#3B3B3B]">
            <Loader2 className="w-4 h-4 text-[#00A6FF] animate-spin" />
            <span className="text-sm text-[#949494]">{message}</span>
        </div>
    </div>
);

// ============ EMPTY STATE ============

const EmptyState: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center px-6 py-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00A6FF]/20 to-[#0085CC]/20 border border-[#00A6FF]/30 flex items-center justify-center mb-6">
            <Sparkles className="w-8 h-8 text-[#00A6FF]" />
        </div>
        <h3 className="text-lg font-semibold text-[#E5E5E5] mb-2">Hi, I'm Ziro!</h3>
        <p className="text-sm text-[#949494] max-w-xs mb-6">
            I can help you design electronics projects - from idea to circuit to 3D enclosure.
        </p>
        <div className="space-y-2 text-left w-full max-w-xs">
            <SuggestionButton text="I want to make a smart doorbell" />
            <SuggestionButton text="Help me build a temperature monitor" />
            <SuggestionButton text="Create an LED that blinks" />
        </div>
    </div>
);

const SuggestionButton: React.FC<{ text: string }> = ({ text }) => (
    <button className="w-full px-4 py-2.5 text-sm text-left text-[#E5E5E5] bg-[#2D2D2D] hover:bg-[#3B3B3B] border border-[#3B3B3B] hover:border-[#00A6FF]/30 rounded-xl transition-all">
        {text}
    </button>
);

// ============ MAIN COMPONENT ============

const UnifiedChatPanel: React.FC<UnifiedChatPanelProps> = ({
    className = '',
    activeTab,
    onTabChange,
    components = [],
    connections = [],
    arduinoCode = '',
    scadCode = '',
    projectName = 'New Project',
    onCircuitUpdate,
    onScadUpdate,
    onProjectNameChange,
}) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initialize Ziro AI
    const {
        isProcessing,
        currentThinking,
        messages,
        projectState,
        sendMessage,
        setExternalState,
        setActiveTab,
    } = useZiroAI({
        onStateUpdate: (update) => {
            // Propagate circuit updates
            if (update.circuit && onCircuitUpdate) {
                const c = update.circuit;
                onCircuitUpdate(
                    c.components || [],
                    c.connections?.map(w => [w.from, w.to, w.color]) || [],
                    c.code || ''
                );
            }
            // Propagate CAD updates
            if (update.cad && onScadUpdate) {
                onScadUpdate(update.cad.scadCode || '', update.cad.parameters || []);
            }
            // Propagate project name
            if (update.projectName && onProjectNameChange) {
                onProjectNameChange(update.projectName);
            }
        },
        onTabSwitch: (tab) => {
            onTabChange(tab);
        },
    });

    // Sync external state changes
    useEffect(() => {
        setExternalState({
            ...projectState,
            activeTab,
            projectName,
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
                connections: connections.map(c => ({
                    from: c[0],
                    to: c[1],
                    color: c[2] || 'green'
                })),
                code: arduinoCode
            },
            cad: {
                ...projectState.cad,
                scadCode
            }
        });
    }, [activeTab, components, connections, arduinoCode, scadCode, projectName]);

    // Sync active tab
    useEffect(() => {
        setActiveTab(activeTab);
    }, [activeTab, setActiveTab]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isProcessing]);

    // Handle submit
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isProcessing) {
            sendMessage(input.trim());
            setInput('');
        }
    };

    return (
        <div className={`flex flex-col h-full bg-[#212121] ${className}`}>
            {/* Header */}
            <div className="px-4 py-3 border-b border-[#3B3B3B]">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00A6FF] to-[#0085CC] flex items-center justify-center shadow-lg shadow-[#00A6FF]/20">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                        <div className="text-sm font-semibold text-[#E5E5E5]">Ziro AI</div>
                        <div className="text-[10px] text-[#676767]">
                            {activeTab === 'idea' && 'Defining your project'}
                            {activeTab === 'circuit' && 'Designing circuits'}
                            {activeTab === '3d' && 'Creating enclosure'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                {messages.length === 0 && !isProcessing && <EmptyState />}

                {messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                ))}

                {isProcessing && (
                    <ThinkingIndicator message={currentThinking || 'Thinking...'} />
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-[#3B3B3B] bg-[#191A1A]">
                <form onSubmit={handleSubmit} className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isProcessing}
                        placeholder="Ask Ziro anything..."
                        className="w-full bg-[#2D2D2D] text-[#E5E5E5] placeholder-[#676767] rounded-xl pl-4 pr-12 py-3 border border-[#3B3B3B] focus:outline-none focus:border-[#00A6FF]/50 focus:ring-1 focus:ring-[#00A6FF]/20 transition-all text-sm disabled:opacity-50"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isProcessing}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#00A6FF] hover:bg-[#0085CC] text-white rounded-lg disabled:opacity-30 disabled:bg-[#3B3B3B] disabled:text-[#676767] transition-all"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default UnifiedChatPanel;
