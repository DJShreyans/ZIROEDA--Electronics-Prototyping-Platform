// =====================================================
// AGENT CHAT PANEL - Reusable chat for each agent
// =====================================================
// 
// Use this component in each tab (Idea, Circuit, 3D)
// Pass the appropriate agent chat hook
//
// =====================================================

import React, { useState, useRef, useEffect } from 'react';
import {
    Send,
    Bot,
    User as UserIcon,
    Sparkles,
    Lightbulb,
    Cpu,
    Box,
    Wrench,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Bell,
} from 'lucide-react';
import { AgentMessage, ToolCall, AgentType } from '../services/ziroAI';

// ============ PROPS ============

interface AgentChatPanelProps {
    agentType: AgentType;
    messages: AgentMessage[];
    isProcessing: boolean;
    currentThinking: string | null;
    onSendMessage: (text: string) => void;
    className?: string;
}

// ============ AGENT CONFIG ============

const AGENT_CONFIG: Record<AgentType, {
    name: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
    color: string;
    placeholder: string;
    emptyTitle: string;
    emptySubtitle: string;
    suggestions: string[];
}> = {
    idea: {
        name: 'Ziro Planner',
        subtitle: 'Project Requirements',
        icon: Lightbulb,
        color: '#EAB308', // Yellow
        placeholder: 'Describe your project idea...',
        emptyTitle: "Let's build something!",
        emptySubtitle: 'Tell me what you want to create and I\'ll help you plan it out.',
        suggestions: [
            'I want to make a smart doorbell',
            'Build a temperature monitoring system',
            'Create a plant watering reminder'
        ]
    },
    circuit: {
        name: 'Ziro Engineer',
        subtitle: 'Circuit Design',
        icon: Cpu,
        color: '#22C55E', // Green
        placeholder: 'Ask about circuits or components...',
        emptyTitle: 'Ready to design!',
        emptySubtitle: 'Ask me to add components, connect wires, or write Arduino code.',
        suggestions: [
            'Add an LED that blinks',
            'Why isn\'t my circuit working?',
            'Add a temperature sensor'
        ]
    },
    '3d': {
        name: 'Ziro Designer',
        subtitle: '3D Enclosure',
        icon: Box,
        color: '#A855F7', // Purple
        placeholder: 'Describe your enclosure needs...',
        emptyTitle: 'Design an enclosure!',
        emptySubtitle: 'Tell me what kind of case you need and I\'ll generate the 3D model.',
        suggestions: [
            'Create an enclosure for my circuit',
            'Make the case taller',
            'Add a USB cutout on the side'
        ]
    }
};

// ============ MESSAGE BUBBLE ============

interface MessageBubbleProps {
    message: AgentMessage;
    agentType: AgentType;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, agentType }) => {
    const isUser = message.role === 'user';
    const config = AGENT_CONFIG[agentType];
    const isNotification = message.content.startsWith('📣');

    if (isNotification) {
        return (
            <div className="flex items-center gap-2 px-4 py-2 bg-[#00A6FF]/10 border border-[#00A6FF]/30 rounded-xl text-sm text-[#00A6FF]">
                <Bell className="w-4 h-4 flex-shrink-0" />
                <span className="text-[#E5E5E5]">{message.content.replace('📣 ', '')}</span>
            </div>
        );
    }

    return (
        <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
            {/* Avatar */}
            <div
                className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${isUser ? 'bg-[#3B3B3B]' : ''
                    }`}
                style={!isUser ? { background: `linear-gradient(135deg, ${config.color}, ${config.color}99)` } : undefined}
            >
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
                    <div className="mb-2 flex flex-wrap gap-1">
                        {message.toolCalls.map((tc) => (
                            <ToolCallBadge key={tc.id} toolCall={tc} agentColor={config.color} />
                        ))}
                    </div>
                )}

                {/* Message Text */}
                <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser
                        ? 'bg-[#3B3B3B] text-white rounded-br-md'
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
    agentColor: string;
}

const ToolCallBadge: React.FC<ToolCallBadgeProps> = ({ toolCall, agentColor }) => {
    const formatName = (name: string) =>
        name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

    const getStatusStyles = () => {
        switch (toolCall.status) {
            case 'completed':
                return { bg: '#22C55E20', border: '#22C55E40', text: '#22C55E' };
            case 'error':
                return { bg: '#EF444420', border: '#EF444440', text: '#EF4444' };
            default:
                return { bg: `${agentColor}20`, border: `${agentColor}40`, text: agentColor };
        }
    };

    const styles = getStatusStyles();

    return (
        <div
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium border"
            style={{ backgroundColor: styles.bg, borderColor: styles.border, color: styles.text }}
        >
            {toolCall.status === 'executing' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
            ) : toolCall.status === 'completed' ? (
                <CheckCircle2 className="w-3 h-3" />
            ) : toolCall.status === 'error' ? (
                <AlertCircle className="w-3 h-3" />
            ) : (
                <Wrench className="w-3 h-3" />
            )}
            <span>{formatName(toolCall.name)}</span>
        </div>
    );
};

// ============ FORMATTED MESSAGE ============

const FormattedMessage: React.FC<{ text: string }> = ({ text }) => {
    if (!text) return null;

    const paragraphs = text.split(/\n\n+/);

    return (
        <div className="space-y-2">
            {paragraphs.map((para, i) => {
                if (para.includes('\n- ') || para.startsWith('- ')) {
                    const items = para.split(/\n- /).filter(i => i.trim());
                    return (
                        <ul key={i} className="list-disc ml-4 space-y-1">
                            {items.map((item, j) => (
                                <li key={j} className="pl-1">
                                    <InlineFormat text={item.startsWith('- ') ? item.slice(2) : item} />
                                </li>
                            ))}
                        </ul>
                    );
                }
                return <p key={i}><InlineFormat text={para} /></p>;
            })}
        </div>
    );
};

const InlineFormat: React.FC<{ text: string }> = ({ text }) => {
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
                if (part === '\n') return <br key={i} />;
                return part;
            })}
        </>
    );
};

// ============ THINKING INDICATOR ============

const ThinkingIndicator: React.FC<{ message: string; color: string }> = ({ message, color }) => (
    <div className="flex gap-3">
        <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${color}, ${color}99)` }}
        >
            <Bot className="w-4 h-4 text-white" />
        </div>
        <div className="flex items-center gap-2 px-4 py-3 bg-[#2D2D2D] rounded-2xl rounded-bl-md border border-[#3B3B3B]">
            <Loader2 className="w-4 h-4 animate-spin" style={{ color }} />
            <span className="text-sm text-[#949494]">{message}</span>
        </div>
    </div>
);

// ============ EMPTY STATE ============

interface EmptyStateProps {
    agentType: AgentType;
    onSuggestionClick: (text: string) => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({ agentType, onSuggestionClick }) => {
    const config = AGENT_CONFIG[agentType];
    const Icon = config.icon;

    return (
        <div className="flex flex-col items-center justify-center h-full text-center px-6 py-8">
            <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border"
                style={{
                    background: `${config.color}15`,
                    borderColor: `${config.color}30`
                }}
            >
                <Icon className="w-8 h-8" style={{ color: config.color }} />
            </div>
            <h3 className="text-lg font-semibold text-[#E5E5E5] mb-2">{config.emptyTitle}</h3>
            <p className="text-sm text-[#949494] max-w-xs mb-6">{config.emptySubtitle}</p>
            <div className="space-y-2 w-full max-w-xs">
                {config.suggestions.map((suggestion, i) => (
                    <button
                        key={i}
                        onClick={() => onSuggestionClick(suggestion)}
                        className="w-full px-4 py-2.5 text-sm text-left text-[#E5E5E5] bg-[#2D2D2D] hover:bg-[#3B3B3B] border border-[#3B3B3B] hover:border-opacity-50 rounded-xl transition-all"
                        style={{ '--hover-border': config.color } as any}
                    >
                        {suggestion}
                    </button>
                ))}
            </div>
        </div>
    );
};

// ============ MAIN COMPONENT ============

const AgentChatPanel: React.FC<AgentChatPanelProps> = ({
    agentType,
    messages,
    isProcessing,
    currentThinking,
    onSendMessage,
    className = ''
}) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const config = AGENT_CONFIG[agentType];
    const Icon = config.icon;

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isProcessing]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isProcessing) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    const handleSuggestionClick = (text: string) => {
        if (!isProcessing) {
            onSendMessage(text);
        }
    };

    return (
        <div className={`flex flex-col h-full bg-[#212121] ${className}`}>
            {/* Header */}
            <div className="px-4 py-3 border-b border-[#3B3B3B]">
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
                        style={{
                            background: `linear-gradient(135deg, ${config.color}, ${config.color}99)`,
                            boxShadow: `0 4px 12px ${config.color}30`
                        }}
                    >
                        <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                        <div className="text-sm font-semibold text-[#E5E5E5]">{config.name}</div>
                        <div className="text-[10px] text-[#676767]">{config.subtitle}</div>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                {messages.length === 0 && !isProcessing && (
                    <EmptyState agentType={agentType} onSuggestionClick={handleSuggestionClick} />
                )}

                {messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} agentType={agentType} />
                ))}

                {isProcessing && (
                    <ThinkingIndicator message={currentThinking || 'Thinking...'} color={config.color} />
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
                        placeholder={config.placeholder}
                        className="w-full bg-[#2D2D2D] text-[#E5E5E5] placeholder-[#676767] rounded-xl pl-4 pr-12 py-3 border border-[#3B3B3B] focus:outline-none focus:border-opacity-50 transition-all text-sm disabled:opacity-50"
                        style={{ '--focus-border': config.color } as any}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isProcessing}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg disabled:opacity-30 transition-all"
                        style={{
                            backgroundColor: input.trim() && !isProcessing ? config.color : '#3B3B3B',
                            color: input.trim() && !isProcessing ? 'white' : '#676767'
                        }}
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AgentChatPanel;
