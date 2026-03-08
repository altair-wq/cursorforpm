export type DocumentType = 
  | 'Problem Statement'
  | 'PRD Draft'
  | 'Prioritization Brief'
  | 'Stakeholder Update';

export type SignalType = 'feedback' | 'interview' | 'analytics' | 'competitor' | 'note';

export interface Signal {
  id: string; // e.g. "Signal 1"
  title: string;
  type: SignalType;
  content: string;
}

export interface ThemeEvidence {
  signalId: string;
  quote: string;
}

export interface Theme {
  name: string;
  mentionCount: number;
  confidence: 'High' | 'Medium' | 'Low';
  evidence: ThemeEvidence[];
}

export interface AnalysisResult {
  themes: Theme[];
  segments: string[];
  openQuestions: string[];
}
