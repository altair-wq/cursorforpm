import React, { useState } from 'react';
import { Trash2, ChevronDown, ChevronUp, AlignLeft } from 'lucide-react';
import { Signal, SignalType } from '@/types';
import { useAppContext } from '@/store/AppContext';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SignalCardProps {
    signal: Signal;
}

const typeColors: Record<SignalType, string> = {
    feedback: 'bg-orange-100 text-orange-700 border-orange-200',
    interview: 'bg-blue-100 text-blue-700 border-blue-200',
    analytics: 'bg-purple-100 text-purple-700 border-purple-200',
    competitor: 'bg-rose-100 text-rose-700 border-rose-200',
    note: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function SignalCard({ signal }: SignalCardProps) {
    const { state, dispatch } = useAppContext();
    const [expanded, setExpanded] = useState(false);
    const isSelected = state.selectedSignalId === signal.id;

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        dispatch({ type: 'REMOVE_SIGNAL', payload: signal.id });
        if (isSelected) {
            dispatch({ type: 'SET_SELECTED_SIGNAL', payload: null });
        }
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        dispatch({ type: 'UPDATE_SIGNAL', payload: { id: signal.id, updates: { title: e.target.value } } });
    };

    const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        dispatch({ type: 'UPDATE_SIGNAL', payload: { id: signal.id, updates: { type: e.target.value as SignalType } } });
    };

    return (
        <div
            className={twMerge(
                clsx(
                    "bg-white rounded-xl border p-4 shadow-sm transition-all duration-200",
                    isSelected ? "border-blue-500 ring-2 ring-blue-100 bg-blue-50/30" : "border-slate-200 hover:border-slate-300"
                )
            )}
            id={`signal-card-${signal.id.replace(/\s+/g, '-')}`}
        >
            <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{signal.id}</span>
                        <select
                            value={signal.type}
                            onChange={handleTypeChange}
                            className={twMerge(
                                clsx(
                                    "text-xs px-2 py-0.5 rounded-full border cursor-pointer appearance-none pr-6 font-medium",
                                    typeColors[signal.type]
                                )
                            )}
                        >
                            <option value="feedback">Feedback</option>
                            <option value="interview">Interview</option>
                            <option value="analytics">Analytics</option>
                            <option value="competitor">Competitor</option>
                            <option value="note">Note</option>
                        </select>
                    </div>
                    <input
                        value={signal.title}
                        onChange={handleTitleChange}
                        className="font-medium text-slate-800 bg-transparent border-none p-0 focus:ring-0 w-full hover:bg-slate-50 rounded focus:bg-white placeholder-slate-400"
                        placeholder="Signal title..."
                    />
                </div>
                <button
                    onClick={handleRemove}
                    className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                    title="Remove Signal"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>

            <div
                className={twMerge(
                    clsx(
                        "text-sm text-slate-600 mt-2 relative cursor-pointer",
                        !expanded && "line-clamp-2"
                    )
                )}
                onClick={() => setExpanded(!expanded)}
            >
                <div className="flex items-start gap-2">
                    {expanded && <AlignLeft className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />}
                    <p className="whitespace-pre-wrap">{signal.content}</p>
                </div>
            </div>

            <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs text-slate-500 flex items-center gap-1 mt-3 hover:text-slate-700 font-medium"
            >
                {expanded ? (
                    <><ChevronUp className="w-3 h-3" /> Show Less</>
                ) : (
                    <><ChevronDown className="w-3 h-3" /> Show More</>
                )}
            </button>
        </div>
    );
}
