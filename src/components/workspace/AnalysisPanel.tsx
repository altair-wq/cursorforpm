import React, { useState } from 'react';
import { useAppContext } from '@/store/AppContext';
import { ChevronDown, ChevronRight, Activity, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export default function AnalysisPanel() {
    const { state, dispatch } = useAppContext();
    const [isExpanded, setIsExpanded] = useState(false);

    if (!state.analysisResult) return null;

    const { themes, openQuestions } = state.analysisResult;

    const handleCitationClick = (signalId: string) => {
        dispatch({ type: 'SET_SELECTED_SIGNAL', payload: signalId });
        // Scroll left panel to the signal card
        const element = document.getElementById(`signal-card-${signalId.replace(/\s+/g, '-')}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    return (
        <div className="mb-6 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-indigo-500" />
                    <h3 className="font-semibold text-slate-800">Signal Insights</h3>
                    <span className="ml-2 text-xs font-medium bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                        {themes.length} Themes Detected
                    </span>
                </div>
                {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
            </button>

            {isExpanded && (
                <div className="p-4 border-t border-slate-200 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {themes.map((theme, idx) => (
                            <div key={idx} className="bg-slate-50 border border-slate-100 p-3 rounded-lg">
                                <div className="flex items-start justify-between mb-2">
                                    <h4 className="font-medium text-slate-800 text-sm leading-tight pr-2">{theme.name}</h4>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        <span className="text-[10px] uppercase font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border">
                                            Mentions: {theme.mentionCount}
                                        </span>
                                        <span className={twMerge(clsx(
                                            "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border",
                                            theme.confidence === 'High' ? "text-green-700 bg-green-50 border-green-200" :
                                                theme.confidence === 'Medium' ? "text-yellow-700 bg-yellow-50 border-yellow-200" :
                                                    "text-red-700 bg-red-50 border-red-200"
                                        ))}>
                                            {theme.confidence}
                                        </span>
                                    </div>
                                </div>
                                {theme.evidence && theme.evidence.length > 0 && (
                                    <div className="mt-2 text-xs text-slate-600 bg-white p-2 border border-slate-100 rounded italic shadow-sm">
                                        "{theme.evidence[0].quote}"
                                        <button
                                            onClick={() => handleCitationClick(theme.evidence[0].signalId)}
                                            className="ml-1 text-indigo-500 hover:text-indigo-700 font-medium not-italic"
                                        >
                                            [{theme.evidence[0].signalId}]
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {openQuestions && openQuestions.length > 0 && (
                        <div className="pt-4 border-t border-slate-100">
                            <h4 className="flex items-center gap-1.5 font-medium text-sm text-amber-800 mb-2">
                                <AlertCircle className="w-4 h-4" /> Open Questions / Unknowns
                            </h4>
                            <ul className="space-y-1">
                                {openQuestions.map((q, i) => (
                                    <li key={i} className="text-sm text-slate-600 pl-4 relative before:content-[''] before:w-1.5 before:h-1.5 before:bg-amber-300 before:rounded-full before:absolute before:left-0 before:top-2">
                                        {q}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
