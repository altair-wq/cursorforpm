import React, { useState } from 'react';
import { FileText, Wand2, Search } from 'lucide-react';
import { useAppContext } from '@/store/AppContext';
import { DocumentType } from '@/types';
import AnalysisPanel from './AnalysisPanel';
import DocumentViewer from './DocumentViewer';
import RewritePopover from './RewritePopover';

const documentTypes: DocumentType[] = [
    'Problem Statement',
    'PRD Draft',
    'Prioritization Brief',
    'Stakeholder Update'
];

export default function DocumentWorkspace() {
    const { state, dispatch } = useAppContext();
    const [selectedText, setSelectedText] = useState('');
    const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);

    const handleGenerate = async () => {
        if (state.signals.length === 0) return;

        dispatch({ type: 'SET_ERROR', payload: null });
        dispatch({ type: 'SET_DOCUMENT', payload: null });

        try {
            // Step 1: Analyze Signals
            dispatch({ type: 'SET_ANALYZING', payload: true });

            const analyzeRes = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ signals: state.signals }),
            });

            if (!analyzeRes.ok) {
                throw new Error(`Analyze API Error: ${await analyzeRes.text()}`);
            }

            const analysisData = await analyzeRes.json();
            if (analysisData.error) throw new Error(analysisData.error);

            dispatch({ type: 'SET_ANALYSIS_RESULT', payload: analysisData });
            dispatch({ type: 'SET_ANALYZING', payload: false });

            // Step 2: Generate Document
            dispatch({ type: 'SET_GENERATING', payload: true });

            const generateRes = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    signals: state.signals,
                    analysis: analysisData,
                    type: state.selectedDocumentType,
                    focusPrompt: state.focusPrompt
                }),
            });

            if (!generateRes.ok) {
                throw new Error(`Generate API Error: ${await generateRes.text()}`);
            }

            const generateData = await generateRes.json();
            if (generateData.error) throw new Error(generateData.error);

            dispatch({ type: 'SET_DOCUMENT', payload: generateData.document });
        } catch (err: any) {
            dispatch({ type: 'SET_ERROR', payload: err.message || 'An unknown error occurred' });
        } finally {
            dispatch({ type: 'SET_ANALYZING', payload: false });
            dispatch({ type: 'SET_GENERATING', payload: false });
        }
    };

    const handleSelection = () => {
        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 0) {
            const range = selection.getRangeAt(0);
            setSelectionRect(range.getBoundingClientRect());
            setSelectedText(selection.toString().trim());
        } else {
            setSelectionRect(null);
            setSelectedText('');
        }
    };

    const clearSelection = () => {
        setSelectionRect(null);
        setSelectedText('');
        window.getSelection()?.removeAllRanges();
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-white relative">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-white z-10 shrink-0">
                <div className="flex items-center gap-3 w-1/2">
                    <div className="relative w-full max-w-sm">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={state.focusPrompt}
                            onChange={(e) => dispatch({ type: 'SET_FOCUS_PROMPT', payload: e.target.value })}
                            placeholder="Focus prompt (e.g. Focus on onboarding...)"
                            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium text-slate-700"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <select
                        value={state.selectedDocumentType}
                        onChange={(e) => dispatch({ type: 'SET_DOCUMENT_TYPE', payload: e.target.value as DocumentType })}
                        className="text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 font-medium text-slate-700 cursor-pointer"
                    >
                        {documentTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>

                    <button
                        onClick={handleGenerate}
                        disabled={state.signals.length === 0 || state.isAnalyzing || state.isGenerating}
                        className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
                    >
                        {state.isAnalyzing || state.isGenerating ? (
                            <span className="flex items-center gap-2">
                                <svg className="animate-spin -ml-1 mr-1 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {state.isAnalyzing ? 'Analyzing signals...' : 'Generating doc...'}
                            </span>
                        ) : (
                            <>
                                <Wand2 className="w-4 h-4" />
                                Generate
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-10 flex flex-col" onMouseUp={handleSelection}>
                {state.error && (
                    <div className="mb-6 max-w-4xl mx-auto w-full p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl text-sm font-medium">
                        Error: {state.error}
                    </div>
                )}

                {!state.generatedDocument && !state.isAnalyzing && !state.isGenerating ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center max-w-md mx-auto">
                        <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mb-5 shadow-sm">
                            <FileText className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-2">Document Workspace</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">
                            Select a document type, optionally add a focus prompt, and click <strong className="text-slate-700">Generate</strong>.
                        </p>
                    </div>
                ) : (
                    <div className="max-w-4xl mx-auto w-full">
                        <AnalysisPanel />

                        {state.generatedDocument && (
                            <div className="bg-white rounded-xl border border-slate-200 p-8 md:p-12 min-h-[600px] shadow-sm relative">
                                <DocumentViewer content={state.generatedDocument} />
                            </div>
                        )}
                    </div>
                )}
            </div>

            {selectionRect && selectedText && (
                <RewritePopover
                    selectedText={selectedText}
                    rect={selectionRect}
                    onClose={clearSelection}
                />
            )}
        </div>
    );
}
