import React, { useState, useEffect } from 'react';
import { Sparkles, X, Check } from 'lucide-react';
import { useAppContext } from '@/store/AppContext';

interface RewritePopoverProps {
    selectedText: string;
    rect: DOMRect;
    onClose: () => void;
}

export default function RewritePopover({ selectedText, rect, onClose }: RewritePopoverProps) {
    const { state, dispatch } = useAppContext();
    const [instruction, setInstruction] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    // Simple bounding box positioning
    const top = window.scrollY + rect.bottom + 10;
    let left = window.scrollX + rect.left + (rect.width / 2) - 160;

    // Keep it within window bounds
    if (left < 20) left = 20;
    if (left > window.innerWidth - 340) left = window.innerWidth - 340;

    const handleRewrite = async () => {
        if (!instruction.trim()) return;
        setStatus('loading');

        try {
            const res = await fetch('/api/rewrite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    selectedText,
                    instruction,
                    fullDocumentContext: state.generatedDocument
                }),
            });

            if (!res.ok) throw new Error(await res.text());
            const data = await res.json();

            if (data.error) throw new Error(data.error);

            // Replace the text in the generated document
            if (state.generatedDocument) {
                const newDoc = state.generatedDocument.replace(selectedText, data.rewrittenText);
                dispatch({ type: 'SET_DOCUMENT', payload: newDoc });
            }

            setStatus('success');
            setTimeout(onClose, 1000); // Close after showing success
        } catch (err) {
            console.error(err);
            setStatus('error');
        }
    };

    return (
        <div
            className="absolute z-50 bg-white rounded-xl shadow-xl border border-slate-200 p-3 w-[320px] flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-200"
            style={{ top, left }}
            onMouseDown={(e) => e.stopPropagation()} // Prevent selection clear
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-indigo-600 font-medium text-sm">
                    <Sparkles className="w-4 h-4" />
                    Rewrite section
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                </button>
            </div>

            <div className="text-xs text-slate-500 line-clamp-2 border-l-2 border-indigo-200 pl-2 italic">
                "{selectedText}"
            </div>

            <div className="flex gap-2">
                <input
                    type="text"
                    value={instruction}
                    onChange={(e) => setInstruction(e.target.value)}
                    placeholder="E.g. make more concise..."
                    className="flex-1 text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRewrite();
                    }}
                    disabled={status === 'loading' || status === 'success'}
                    autoFocus
                />
                <button
                    onClick={handleRewrite}
                    disabled={!instruction.trim() || status === 'loading' || status === 'success'}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center min-w-[64px]"
                >
                    {status === 'loading' ? (
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    ) : status === 'success' ? (
                        <Check className="w-4 h-4" />
                    ) : (
                        'Go'
                    )}
                </button>
            </div>

            {status === 'error' && (
                <p className="text-xs text-red-500">Failed to rewrite section.</p>
            )}
        </div>
    );
}
