import React, { useState } from 'react';
import { Plus, Database, Sparkle } from 'lucide-react';
import { useAppContext } from '@/store/AppContext';
import SignalCard from './SignalCard';
import FileUpload from './FileUpload';
import { demoSignals } from '@/utils/demoData';

export default function SignalInbox() {
    const { state, dispatch } = useAppContext();
    const [pasteText, setPasteText] = useState('');

    const handlePasteAdd = () => {
        if (!pasteText.trim()) return;

        dispatch({
            type: 'ADD_SIGNAL',
            payload: {
                title: 'Pasted Note',
                type: 'note',
                content: pasteText.trim()
            }
        });
        setPasteText('');
    };

    const loadDemoData = () => {
        dispatch({ type: 'LOAD_SAMPLE_DATA', payload: demoSignals });
    };

    return (
        <div className="w-[400px] bg-slate-50 border-r border-slate-200 flex flex-col h-full flex-shrink-0">
            <div className="p-4 border-b border-slate-200 bg-white">
                <h2 className="text-lg font-semibold text-slate-800 mb-1">Signal Inbox</h2>
                <p className="text-sm text-slate-500 mb-4">
                    Paste unstructured product signals or upload files.
                </p>

                <div className="space-y-3">
                    <div className="flex bg-white rounded-lg border focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-500 overflow-hidden shadow-sm transition-all">
                        <input
                            type="text"
                            value={pasteText}
                            onChange={(e) => setPasteText(e.target.value)}
                            placeholder="Paste feedback or note here..."
                            className="flex-1 bg-transparent px-3 py-2 text-sm border-none focus:ring-0"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handlePasteAdd();
                            }}
                        />
                        <button
                            onClick={handlePasteAdd}
                            disabled={!pasteText.trim()}
                            className="px-3 bg-slate-50 hover:bg-slate-100 text-slate-600 disabled:opacity-50 transition-colors border-l"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex items-center gap-2">
                        <FileUpload />
                        {state.signals.length === 0 && (
                            <button
                                onClick={loadDemoData}
                                className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium rounded-lg transition-colors border border-blue-200 w-full justify-center"
                            >
                                <Database className="w-4 h-4" />
                                Load Demo Data
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth">
                {state.signals.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                            <Sparkle className="w-6 h-6 text-slate-400" />
                        </div>
                        <p className="text-sm text-slate-600 font-medium">No signals yet</p>
                        <p className="text-xs text-slate-400 mt-1 max-w-[240px]">
                            “Paste support tickets, interview notes, NPS comments, analytics summaries, or competitor notes. InsightFlow turns messy product signals into structured clarity.”
                        </p>
                    </div>
                ) : (
                    state.signals.map((signal) => (
                        <SignalCard key={signal.id} signal={signal} />
                    ))
                )}
            </div>

            {state.signals.length > 0 && (
                <div className="p-3 bg-white border-t border-slate-200 text-xs text-slate-500 text-center font-medium">
                    {state.signals.length} signal{state.signals.length !== 1 ? 's' : ''} in inbox
                </div>
            )}
        </div>
    );
}
