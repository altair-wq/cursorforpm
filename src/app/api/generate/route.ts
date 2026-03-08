import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { Signal, AnalysisResult, DocumentType } from '@/types';

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
});

export async function POST(req: Request) {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: 'GEMINI_API_KEY is missing' }, { status: 500 });
        }

        const { signals, analysis, type, focusPrompt } = await req.json() as {
            signals: Signal[];
            analysis: AnalysisResult;
            type: DocumentType;
            focusPrompt: string;
        };

        if (!signals || !type || !analysis) {
            return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
        }

        let artifactStructure = '';
        if (type === 'Problem Statement') {
            artifactStructure = 'one-paragraph evidence-backed framing, clear user problem, why it matters.';
        } else if (type === 'PRD Draft') {
            artifactStructure = `Sections: Title, Problem, Background/context, User stories, Requirements, Out of scope, Open questions, Risks/assumptions, Success metrics`;
        } else if (type === 'Prioritization Brief') {
            artifactStructure = 'detected issues/themes, impact/effort assessment, recommendation, tradeoffs.';
        } else if (type === 'Stakeholder Update') {
            artifactStructure = 'concise plain-English summary, top findings, recommended next step, risks.';
        }

        const systemPrompt = `You are an expert Product Manager. Your primary task is to generate an evidence-backed product document named "${type}".
The structure must be: ${artifactStructure}

Rules:
1. Ground claims in the provided signal set and analysis JSON.
2. Every major claim MUST include inline citations like [Signal 1], [Signal 2]. Do NOT invent citations.
3. If evidence is weak or missing, explicitly write: "Low confidence — validate with further research".
4. Output cleanly formatted Markdown.
5. Do NOT include introductory greetings or conversational text. Output ONLY the document content itself.
${focusPrompt ? `\n6. SPECIAL USER FOCUS: ${focusPrompt}` : ''}
`;

        const userContent = `Here is the analysis:\n${JSON.stringify(analysis, null, 2)}
    
Here are the raw signals context:\n${signals.map(s => `[${s.id}] (${s.type}): ${s.title}\n${s.content}`).join('\n\n--- \n\n')}\n\nPlease generate the document.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: userContent,
            config: {
                systemInstruction: systemPrompt,
            }
        });

        const text = response.text;

        return NextResponse.json({ document: text });
    } catch (error: any) {
        console.error("Generate API Error:", error);
        return NextResponse.json({ error: error.message || 'Failed to generate document' }, { status: 500 });
    }
}
