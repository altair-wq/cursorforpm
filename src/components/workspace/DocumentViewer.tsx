import React, { useRef, useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { useAppContext } from '@/store/AppContext';

interface DocumentViewerProps {
    content: string;
}

export default function DocumentViewer({ content }: DocumentViewerProps) {
    const { dispatch } = useAppContext();
    const contentRef = useRef<HTMLDivElement>(null);

    // Custom renderer for texts to detect [Signal X]
    // We can do this simply by replacing text nodes with HTML containing span tags
    // However, simpler is to let react-markdown parse normally, and apply a post-pass or custom components.
    // Using custom `components` prop in react-markdown to override `p` and `li` tags to parse citations inside them.

    const handleCitationClickInner = (e: React.MouseEvent<HTMLElement>) => {
        const target = e.target as HTMLElement;
        if (target.dataset.signal) {
            const signalId = target.dataset.signal;
            dispatch({ type: 'SET_SELECTED_SIGNAL', payload: signalId });
            const element = document.getElementById(`signal-card-${signalId.replace(/\s+/g, '-')}`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    };

    const processTextWithCitations = (text: string) => {
        // Splits text by [Signal X] pattern
        const regex = /\[Signal\s+\d+\]/gi;
        const parts = text.split(regex);
        const matches = text.match(regex) || [];

        return parts.reduce((acc: React.ReactNode[], part, i) => {
            acc.push(part);
            if (matches[i]) {
                const signalMatch = matches[i];
                const matchDigits = signalMatch.match(/\d+/);
                const signalId = matchDigits ? `Signal ${matchDigits[0]}` : signalMatch.replace(/[[\]]/g, '');
                acc.push(
                    <span
                        key={i}
                        data-signal={signalId}
                        onClick={handleCitationClickInner}
                        className="inline-flex cursor-pointer text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded align-middle hover:bg-blue-100 hover:border-blue-300 transition-colors mx-1 shadow-sm"
                    >
                        {signalMatch}
                    </span>
                );
            }
            return acc;
        }, []);
    };

    return (
        <div
            className="prose prose-slate max-w-none text-slate-800"
            ref={contentRef}
        >
            <ReactMarkdown
                components={{
                    p: ({ node, children, ...props }) => {
                        // Process string children to have smart citations
                        const processedChildren = React.Children.map(children, child => {
                            if (typeof child === 'string') {
                                return processTextWithCitations(child);
                            }
                            return child;
                        });
                        return <p {...props} className="mb-4 leading-relaxed">{processedChildren}</p>;
                    },
                    li: ({ node, children, ...props }) => {
                        const processedChildren = React.Children.map(children, child => {
                            if (typeof child === 'string') {
                                return processTextWithCitations(child);
                            }
                            return child;
                        });
                        return <li {...props} className="mb-2 leading-relaxed">{processedChildren}</li>;
                    },
                    h1: ({ node, ...props }) => <h1 {...props} className="text-3xl font-bold tracking-tight text-slate-900 mt-8 mb-4 border-b pb-2" />,
                    h2: ({ node, ...props }) => <h2 {...props} className="text-2xl font-semibold tracking-tight text-slate-800 mt-8 mb-3" />,
                    h3: ({ node, ...props }) => <h3 {...props} className="text-xl font-medium tracking-tight text-slate-800 mt-6 mb-2" />,
                    ul: ({ node, ...props }) => <ul {...props} className="list-disc pl-6 mb-6 space-y-2 marker:text-slate-400" />,
                    ol: ({ node, ...props }) => <ol {...props} className="list-decimal pl-6 mb-6 space-y-2 marker:text-slate-400" />,
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
