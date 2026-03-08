import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
});

export async function POST(req: Request) {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: 'GEMINI_API_KEY is missing' }, { status: 500 });
        }

        const { selectedText, instruction, fullDocumentContext } = await req.json();

        if (!selectedText || !instruction) {
            return NextResponse.json({ error: 'Missing selectedText or instruction' }, { status: 400 });
        }

        const systemPrompt = `You are an expert Product Manager assistant. Your job is to rewrite a specific section of a PM document based on user instructions.
    
Make sure the tone remains professional. Do not add conversational filler.
Output ONLY the rewritten text, so it can be used as a drop-in replacement for the selected text.`;

        const userContent = `Here is the full document context for reference (do not rewrite anything outside the selection):
---
${fullDocumentContext || '(No context provided)'}
---

Text to rewrite exactly:
---
${selectedText}
---

Instruction: ${instruction}

Please provide ONLY the rewritten text:`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: userContent,
            config: {
                systemInstruction: systemPrompt,
            }
        });

        const text = response.text;

        return NextResponse.json({ rewrittenText: text.trim() });
    } catch (error: any) {
        console.error("Rewrite API Error:", error);
        return NextResponse.json({ error: error.message || 'Failed to rewrite text' }, { status: 500 });
    }
}
