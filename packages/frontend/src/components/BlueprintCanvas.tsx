
import React, { useEffect, useRef, useState, useMemo } from 'react';
import mermaid from 'mermaid';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { ProjectBrief } from '../services/ziroAI';

// Initialize mermaid with specific theme settings
mermaid.initialize({
    startOnLoad: true,
    theme: 'dark',
    securityLevel: 'loose',
    fontFamily: 'Inter, system-ui, sans-serif',
});

interface BlueprintCanvasProps {
    brief: ProjectBrief;
}

const MermaidBlock: React.FC<{ code: string }> = ({ code }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [svg, setSvg] = useState<string>('');

    useEffect(() => {
        const renderChart = async () => {
            if (!code) return;
            try {
                // Ensure unique ID for every render to avoid conflicts
                const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
                const { svg } = await mermaid.render(id, code);
                setSvg(svg);
            } catch (error) {
                console.error("Mermaid failed to render", error);
                setSvg(`<div class="text-red-500 text-xs p-2 bg-red-900/20 rounded border border-red-500/30">Failed to render diagram</div>`);
            }
        };
        renderChart();
    }, [code]);

    return (
        <div
            className="mermaid-container flex justify-center p-4 my-2 bg-[#1A1A1A]/50 rounded-lg border border-[#333] mx-auto w-fit max-w-[90%]"
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    );
};

const BlueprintCanvas: React.FC<BlueprintCanvasProps> = React.memo(({ brief }) => {

    // If no README generated yet, show Empty State
    if (!brief.readme) {
        return (
            <div className="w-full h-full bg-[#3B3B3B] flex flex-col items-center justify-center text-center p-8">
                <div className="mb-6 opacity-20 hover:opacity-30 transition-opacity">
                    <svg
                        width="64"
                        height="64"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-white"
                    >
                        <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                        <path d="M9 18h6" />
                        <path d="M10 22h4" />
                    </svg>
                </div>
                <h2 className="text-xl font-medium text-gray-400 mb-2">Project Blueprint</h2>
                <p className="text-gray-600 text-sm">
                    Discuss your idea with Ziro to generate a plan.
                </p>
            </div>
        );
    }

    const content = brief.readme;

    // Memoize components to prevent re-renders of Mermaid blocks
    const markdownComponents = useMemo(() => ({
        code(props: any) {
            const { children, className, ...rest } = props;
            const match = /language-(\w+)/.exec(className || '');

            if (match && match[1] === 'mermaid') {
                return <MermaidBlock code={String(children).replace(/\n$/, '')} />;
            }

            return <code className={className} {...rest}>{children}</code>;
        }
    }), []);

    return (
        <div className="w-full h-full bg-[#3B3B3B] overflow-y-scroll custom-scrollbar">
            {/* 
                Force Markdown Styles via CSS 
                (Reliable fallback if Tailwind Prose plugin has configuration issues)
            */}
            <style>{`
                /* Custom Dark Scrollbar to prevent layout shift */
                .custom-scrollbar::-webkit-scrollbar {
                    width: 14px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #2b2b2b;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #444;
                    border-radius: 20px;
                    border: 3px solid #2b2b2b;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background-color: #555;
                }

                .markdown-content table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 1.5rem 0;
                    font-size: 0.9em;
                }
                .markdown-content th, .markdown-content td {
                    border: 1px solid #555;
                    padding: 12px;
                    text-align: left;
                    color: #d1d5db;
                }
                .markdown-content th {
                    background-color: #2b2b2b;
                    font-weight: 600;
                    color: #fff;
                }
                .markdown-content tr:nth-child(even) {
                    background-color: #333;
                }
                .markdown-content ul, .markdown-content ol {
                    margin: 1rem 0;
                    padding-left: 1.5rem;
                }
                .markdown-content li {
                    margin: 0.5rem 0;
                    color: #d1d5db;
                    list-style-type: disc;
                }
                .markdown-content ol li {
                     list-style-type: decimal;
                }
                .markdown-content h1 {
                    font-size: 2rem;
                    font-weight: 700;
                    color: #fff;
                    margin-bottom: 1.5rem;
                    padding-bottom: 0.5rem;
                    border-bottom: 1px solid #555;
                }
                .markdown-content h2 {
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: #e5e7eb;
                    margin-top: 2rem;
                    margin-bottom: 1rem;
                    padding-bottom: 0.5rem;
                    border-bottom: 1px solid #4b4b4b;
                }
                .markdown-content h3 {
                    font-size: 1.25rem;
                    font-weight: 600;
                    color: #e5e7eb;
                    margin-top: 1.5rem;
                    margin-bottom: 0.5rem;
                }
                .markdown-content blockquote {
                    border-left: 4px solid #3b82f6;
                    background: #2b2b2b;
                    padding: 1rem;
                    margin: 1.5rem 0;
                    color: #9ca3af;
                    border-radius: 0 0.375rem 0.375rem 0;
                }
                .markdown-content p {
                    margin-bottom: 1rem;
                    line-height: 1.7;
                    color: #d1d5db;
                }
                .markdown-content code {
                    background: #2b2b2b;
                    padding: 0.2rem 0.4rem;
                    border-radius: 0.25rem;
                    font-family: monospace;
                    font-size: 0.9em;
                }
                /* Mermaid container centering */
                .mermaid-container {
                    display: flex;
                    justify-content: center;
                    margin: 2rem auto;
                }
            `}</style>

            <div className="max-w-4xl mx-auto py-12 px-12">
                <article className="markdown-content">
                    <Markdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                        components={markdownComponents}
                    >
                        {content}
                    </Markdown>

                </article>

                <div className="mt-16 pt-8 border-t border-[#444] flex justify-between items-center text-xs text-gray-500">
                    <span>Generated by Ziro AI</span>
                    <span>{new Date().toLocaleDateString()}</span>
                </div>
            </div>
        </div>
    );
});

export default BlueprintCanvas;
