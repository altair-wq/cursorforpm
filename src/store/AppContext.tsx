'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Signal, DocumentType, AnalysisResult } from '@/types';

interface AppState {
    signals: Signal[];
    selectedDocumentType: DocumentType;
    focusPrompt: string;
    analysisResult: AnalysisResult | null;
    generatedDocument: string | null;
    isAnalyzing: boolean;
    isGenerating: boolean;
    isRewriting: boolean;
    selectedSignalId: string | null; // For highlighting citation
    error: string | null;
}

type Action =
    | { type: 'ADD_SIGNAL'; payload: Omit<Signal, 'id'> }
    | { type: 'REMOVE_SIGNAL'; payload: string }
    | { type: 'UPDATE_SIGNAL'; payload: { id: string; updates: Partial<Signal> } }
    | { type: 'LOAD_SAMPLE_DATA'; payload: Signal[] }
    | { type: 'SET_DOCUMENT_TYPE'; payload: DocumentType }
    | { type: 'SET_FOCUS_PROMPT'; payload: string }
    | { type: 'SET_ANALYZING'; payload: boolean }
    | { type: 'SET_ANALYSIS_RESULT'; payload: AnalysisResult }
    | { type: 'SET_GENERATING'; payload: boolean }
    | { type: 'SET_DOCUMENT'; payload: string }
    | { type: 'SET_REWRITING'; payload: boolean }
    | { type: 'SET_SELECTED_SIGNAL'; payload: string | null }
    | { type: 'SET_ERROR'; payload: string | null };

const initialState: AppState = {
    signals: [],
    selectedDocumentType: 'PRD Draft',
    focusPrompt: '',
    analysisResult: null,
    generatedDocument: null,
    isAnalyzing: false,
    isGenerating: false,
    isRewriting: false,
    selectedSignalId: null,
    error: null,
};

function appReducer(state: AppState, action: Action): AppState {
    switch (action.type) {
        case 'ADD_SIGNAL': {
            const newId = `Signal ${state.signals.length + 1}`;
            return { ...state, signals: [...state.signals, { id: newId, ...action.payload }] };
        }
        case 'REMOVE_SIGNAL':
            return { ...state, signals: state.signals.filter((s) => s.id !== action.payload) };
        case 'UPDATE_SIGNAL':
            return {
                ...state,
                signals: state.signals.map((s) =>
                    s.id === action.payload.id ? { ...s, ...action.payload.updates } : s
                ),
            };
        case 'LOAD_SAMPLE_DATA':
            return { ...state, signals: action.payload };
        case 'SET_DOCUMENT_TYPE':
            return { ...state, selectedDocumentType: action.payload };
        case 'SET_FOCUS_PROMPT':
            return { ...state, focusPrompt: action.payload };
        case 'SET_ANALYZING':
            return { ...state, isAnalyzing: action.payload, error: null };
        case 'SET_ANALYSIS_RESULT':
            return { ...state, analysisResult: action.payload };
        case 'SET_GENERATING':
            return { ...state, isGenerating: action.payload, error: null };
        case 'SET_DOCUMENT':
            return { ...state, generatedDocument: action.payload };
        case 'SET_REWRITING':
            return { ...state, isRewriting: action.payload, error: null };
        case 'SET_SELECTED_SIGNAL':
            return { ...state, selectedSignalId: action.payload };
        case 'SET_ERROR':
            return { ...state, error: action.payload };
        default:
            return state;
    }
}

const AppContext = createContext<{
    state: AppState;
    dispatch: React.Dispatch<Action>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(appReducer, initialState);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}
