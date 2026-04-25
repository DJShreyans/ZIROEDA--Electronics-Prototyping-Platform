import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '@ziroeda/shared';
import { Send, Bot, User as UserIcon, Sparkles } from 'lucide-react';
import { User } from 'firebase/auth';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
  projectName: string;
  onProjectNameChange: (name: string) => void;
  user: User | null;
  saveStatus?: 'saved' | 'saving' | 'unsaved' | 'error';
  lastSavedAt?: Date | null;
  isReadOnly?: boolean;
}

const FormattedMessage: React.FC<{ text: string }> = ({ text = "" }) => {
  if (!text) return null;
  const paragraphs = text.split(/\n\n+/);
  return (
    <div className="space-y-3">
      {paragraphs.map((para, pIdx) => {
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
          <p key={pIdx} className="leading-relaxed">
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
          return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code key={i} className="bg-[#2D2D2D] px-1.5 py-0.5 rounded text-[#00A6FF] font-mono text-xs border border-[#3B3B3B]">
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

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  onSendMessage,
  isProcessing,
  isReadOnly
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing && !isReadOnly) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#212121] w-full relative">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#3B3B3B]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00A6FF] to-[#0085CC] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#E5E5E5]">Ziro AI</div>
            <div className="text-[10px] text-[#676767]">Your design assistant</div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00A6FF]/20 to-[#0085CC]/20 border border-[#00A6FF]/30 flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-[#00A6FF]" />
            </div>
            <h3 className="text-lg font-semibold text-[#E5E5E5] mb-2">How can I help?</h3>
            <p className="text-sm text-[#949494] max-w-xs">
              Describe what you want to build, and I'll help you design the circuit, code, and enclosure.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center ${msg.role === 'user'
                ? 'bg-[#3B3B3B]'
                : 'bg-gradient-to-br from-[#00A6FF] to-[#0085CC]'
              }`}>
              {msg.role === 'user' ? (
                <UserIcon className="w-3.5 h-3.5 text-[#949494]" />
              ) : (
                <Bot className="w-3.5 h-3.5 text-white" />
              )}
            </div>

            {/* Message */}
            <div className={`flex-1 ${msg.role === 'user' ? 'flex flex-col items-end' : ''}`}>
              <div
                className={`max-w-[95%] rounded-2xl px-4 py-3 text-sm ${msg.role === 'user'
                    ? 'bg-[#00A6FF] text-white rounded-br-md'
                    : msg.isError
                      ? 'bg-[#EF4444]/10 text-[#FCA5A5] border border-[#EF4444]/30 rounded-bl-md'
                      : 'bg-[#2D2D2D] text-[#E5E5E5] border border-[#3B3B3B] rounded-bl-md'
                  }`}
              >
                <FormattedMessage text={msg.text} />
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isProcessing && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00A6FF] to-[#0085CC] flex items-center justify-center flex-shrink-0">
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-[#2D2D2D] px-4 py-3 rounded-2xl rounded-bl-md border border-[#3B3B3B] flex gap-1.5 items-center">
              <span className="w-2 h-2 bg-[#00A6FF] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-[#00A6FF] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-[#00A6FF] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-[#3B3B3B] bg-[#191A1A]">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isProcessing || isReadOnly}
            placeholder={isReadOnly ? "Chat disabled in Read-only mode" : "Ask Ziro anything..."}
            className={`w-full bg-[#2D2D2D] text-[#E5E5E5] placeholder-[#676767] rounded-xl pl-4 pr-12 py-3 border border-[#3B3B3B] focus:outline-none focus:border-[#00A6FF]/50 focus:ring-1 focus:ring-[#00A6FF]/20 transition-all text-sm ${isReadOnly ? 'cursor-not-allowed opacity-60' : ''}`}
          />
          <button
            type="submit"
            disabled={!input.trim() || isProcessing || isReadOnly}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#00A6FF] hover:bg-[#0085CC] text-white rounded-lg disabled:opacity-30 disabled:bg-[#3B3B3B] disabled:text-[#676767] transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
