import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { Signal } from '@/types';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
});

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is missing' }, { status: 500 });
    }

    const { signals } = await req.json() as { signals: Signal[] };

    if (!signals || signals.length === 0) {
      return NextResponse.json({ error: 'No signals provided' }, { status: 400 });
    }

    const systemPrompt = `You are an expert Product Manager assistant. Your job is to analyze a set of raw product signals (feedback, interview notes, analytics, etc.) and return a highly structured JSON analysis.
You MUST reply with ONLY raw JSON, with no markdown formatting tags like \`\`\`json. 

The JSON schema must be exactly:
{
  "themes": [
    {
      "name": "string",
      "mentionCount": number,
      "confidence": "High|Medium|Low",
      "evidence": [
        {"signalId": "string", "quote": "string"}
      ]
    }
  ],
  "segments": ["string"],
  "openQuestions": ["string"]
}

Group similar signals into 3-5 distinct, meaningful themes. Provide exact quotes. If evidence is weak, mark confidence as Low. Identify any clear user segments or open questions.`;

    const userContent = `Here are the signals to analyze:\n\n${signals.map(s => `[${s.id}] (${s.type}): ${s.title}\n${s.content}`).join('\n\n--- \n\n')}\n\nPlease analyze these and provide the JSON output.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userContent,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;

    // Extract JSON block in case Gemini accidentally included markdown despite the responseMimeType
    const jsonStr = text.replace(/```json\n?/g, '').replace(/```/g, '').trim();
    const result = JSON.parse(jsonStr);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Analyze API Error:", error);
    return NextResponse.json({ error: error.message || 'Failed to analyze signals' }, { status: 500 });
  }
}
