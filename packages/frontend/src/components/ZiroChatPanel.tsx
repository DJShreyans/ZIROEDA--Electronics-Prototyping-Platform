// =====================================================
// ZIRO CHAT PANEL - Unified Tab-Aware Chat
// =====================================================
// 
// Single chat that adapts based on active tab:
// - Same conversation across all tabs
// - UI color/icon changes based on tab
// - AI knows which tab you're in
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
    ArrowRight,
} from 'lucide-react';
import { ChatMessage, ToolCall, TabType } from '../services/ziroAI';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// ============ PROPS ============

interface ZiroChatPanelProps {
    activeTab: TabType;
    messages: ChatMessage[];
    isProcessing: boolean;
    currentThinking: string | null;
    onSendMessage: (text: string) => void;
    onSwitchTab?: (tab: TabType) => void;
    suggestedTab?: TabType;
    className?: string;
}

// ============ TAB THEMES ============

const TAB_THEMES: Record<TabType, {
    name: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
    color: string;
    placeholder: string;
}> = {
    idea: {
        name: 'Ziro',
        subtitle: 'Planning Mode',
        icon: Lightbulb,
        color: '#EAB308',
        placeholder: 'Describe what you want to build...'
    },
    circuit: {
        name: 'Ziro',
        subtitle: 'Design Mode',
        icon: Cpu,
        color: '#22C55E',
        placeholder: 'Ask about components or circuits...'
    },
    '3d': {
        name: 'Ziro',
        subtitle: 'CAD Mode',
        icon: Box,
        color: '#A855F7',
        placeholder: 'Describe your enclosure needs...'
    },
    fabricate: {
        name: 'Ziro',
        subtitle: 'Fabrication Mode',
        icon: Wrench,
        color: '#F97316',
        placeholder: 'Ask about assembly or parts...'
    }
};

// ============ HELPER COMPONENTS (Functions for Hoisting) ============

function ToolCallBadge({ toolCall, color }: { toolCall: ToolCall; color: string }) {
    const formatName = (name: string) =>
        name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

    const getStatusStyles = () => {
        switch (toolCall.status) {
            case 'completed':
                return { bg: '#22C55E20', border: '#22C55E40', text: '#22C55E' };
            case 'error':
                return { bg: '#EF444420', border: '#EF444440', text: '#EF4444' };
            default:
                return { bg: `${color}20`, border: `${color}40`, text: color };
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
}

function FormattedMessage({ text }: { text: string }) {
    if (!text) return null;

    return (
        <div className="prose prose-invert prose-sm max-w-none 
                prose-p:leading-relaxed prose-p:mb-2 last:prose-p:mb-0
                prose-a:text-brand-400 prose-a:no-underline hover:prose-a:underline
                prose-code:text-brand-300 prose-code:bg-dark-900/50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded
                prose-pre:bg-dark-900 prose-pre:border prose-pre:border-dark-700/50 prose-pre:rounded-xl prose-pre:p-4
                prose-ul:list-disc prose-ul:ml-4 prose-ul:my-2
                prose-ol:list-decimal prose-ol:ml-4 prose-ol:my-2
                prose-headings:font-bold prose-headings:text-gray-100 prose-headings:mb-2 prose-headings:mt-4
                prose-strong:text-white">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {text}
            </ReactMarkdown>
        </div>
    );
}

function ThinkingIndicator({ message, color }: { message: string; color: string }) {
    return (
        <div className="flex items-center gap-3 px-4 py-3 bg-dark-800/80 backdrop-blur-md rounded-2xl rounded-bl-md border border-dark-700 w-full animate-fade-in shadow-[0_0_15px_rgba(20,184,166,0.1)]">
            <Loader2 className="w-5 h-5 animate-spin" style={{ color }} />
            <span className="text-sm text-gray-300 font-medium animate-pulse">{message}</span>
        </div>
    );
}

function EmptyState({ activeTab, onSuggestionClick }: { activeTab: TabType; onSuggestionClick: (text: string) => void }) {
    const theme = TAB_THEMES[activeTab];

    const suggestions: Record<TabType, string[]> = {
        idea: [
            'I want to build a smart doorbell',
            'Help me make a temperature monitor',
            'Create a plant watering reminder'
        ],
        circuit: [
            'Add a blinking LED',
            'Connect a temperature sensor',
            'Why isn\'t my LED turning on?'
        ],
        '3d': [
            'Create an enclosure for my circuit',
            'Make the box taller',
            'Add a USB port cutout'
        ],
        fabricate: [
            'Generate assembly instructions',
            'Give me a summary of my project',
            'What parts do I need to buy?'
        ]
    };

    return (
        <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
            <h3 className="text-lg font-semibold text-[#E5E5E5] mb-2">Hi, I'm Ziro!</h3>
            <p className="text-sm text-[#949494] max-w-xs mb-6">
                I can help you build complete electronics projects - from planning to circuit design to 3D enclosures.
            </p>
            <div className="space-y-2 w-full max-w-xs">
                {suggestions[activeTab].map((suggestion, i) => (
                    <button
                        key={i}
                        onClick={() => onSuggestionClick(suggestion)}
                        className="w-full px-4 py-2.5 text-sm text-left text-[#E5E5E5] bg-[#2D2D2D] hover:bg-[#3B3B3B] border border-[#3B3B3B] rounded-xl transition-all"
                    >
                        {suggestion}
                    </button>
                ))}
            </div>
        </div>
    );
}

function TabSwitchSuggestion({ suggestedTab, onSwitch }: { suggestedTab: TabType; onSwitch: () => void }) {
    const theme = TAB_THEMES[suggestedTab];
    const Icon = theme.icon;

    const tabNames: Record<TabType, string> = {
        idea: 'Planning',
        circuit: 'Circuit Designer',
        '3d': '3D Designer',
        fabricate: 'Fabrication'
    };

    return (
        <button
            onClick={onSwitch}
            className="flex items-center gap-2 px-3 py-2 bg-[#2D2D2D] hover:bg-[#3B3B3B] border rounded-xl transition-all text-sm w-full justify-center"
            style={{ borderColor: `${theme.color}40` }}
        >
            <Icon className="w-4 h-4" style={{ color: theme.color }} />
            <span className="text-[#E5E5E5]">Switch to {tabNames[suggestedTab]}</span>
            <ArrowRight className="w-4 h-4 text-[#676767]" />
        </button>
    );
}

function MessageBubble({ message, activeTab }: { message: ChatMessage; activeTab: TabType }) {
    const isUser = message.role === 'user';
    const theme = TAB_THEMES[activeTab];

    return (
        <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex flex-col max-w-[95%] ${isUser ? 'items-end' : 'items-start'}`}>
                {/* Tool Calls */}
                {message.toolCalls && message.toolCalls.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-1">
                        {message.toolCalls.map((tc) => (
                            <ToolCallBadge key={tc.id} toolCall={tc} color={theme.color} />
                        ))}
                    </div>
                )}

                {/* Message Text */}
                <div
                    className={`rounded-2xl px-5 py-3.5 text-sm leading-relaxed transition-all duration-300 w-full shadow-lg backdrop-blur-sm ${isUser
                        ? 'bg-brand-600/90 text-white rounded-br-sm text-right border border-brand-500/50'
                        : 'bg-dark-800/90 text-gray-200 border border-dark-700/80 rounded-bl-sm text-left'
                        }`}
                >
                    <FormattedMessage text={message.content} />
                </div>
            </div>
        </div>
    );
}

// ============ MAIN COMPONENT ============

const ZiroChatPanel: React.FC<ZiroChatPanelProps> = ({
    activeTab,
    messages,
    isProcessing,
    currentThinking,
    onSendMessage,
    onSwitchTab,
    suggestedTab,
    className = ''
}) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const theme = TAB_THEMES[activeTab];
    const Icon = theme.icon;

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

    return (
        <div className={`flex flex-col h-full bg-dark-900/60 backdrop-blur-xl border-r border-dark-700/50 overflow-hidden ${className}`}>
            {/* Messages - no header, cleaner design */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-4">
                {messages.length === 0 && !isProcessing && (
                    <EmptyState activeTab={activeTab} onSuggestionClick={onSendMessage} />
                )}

                {messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} activeTab={activeTab} />
                ))}

                {isProcessing && (
                    <ThinkingIndicator message={currentThinking || 'Thinking...'} color={theme.color} />
                )}

                {/* Tab switch suggestion */}
                {suggestedTab && suggestedTab !== activeTab && onSwitchTab && (
                    <div className="flex justify-center pt-2">
                        <TabSwitchSuggestion
                            suggestedTab={suggestedTab}
                            onSwitch={() => onSwitchTab(suggestedTab)}
                        />
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input - colored accent based on active tab */}
            <div className="p-4 border-t border-dark-700/80 bg-dark-900/80 backdrop-blur-xl">
                <form onSubmit={handleSubmit} className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isProcessing}
                        placeholder={theme.placeholder}
                        className="w-full bg-dark-800/90 text-gray-100 placeholder-gray-500 rounded-2xl pl-5 pr-14 py-3.5 border border-dark-700/80 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50 text-sm disabled:opacity-50 transition-all duration-300 shadow-inner"
                        style={{
                            borderColor: input.trim() ? theme.color : undefined,
                            boxShadow: input.trim() ? `0 0 15px ${theme.color}20` : undefined
                        }}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isProcessing}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg disabled:opacity-30 transition-all duration-300"
                        style={{
                            backgroundColor: input.trim() && !isProcessing ? theme.color : '#3B3B3B',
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

export default ZiroChatPanel;
