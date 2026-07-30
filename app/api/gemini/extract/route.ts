import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT_A } from '@/lib/ai-service';
import { validateApiPayload } from '@/lib/security-utils';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const body = await req.json();

    const validation = validateApiPayload(body);
    if (!validation.isValid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { base64Image } = body;

    if (!base64Image || typeof base64Image !== 'string') {
      return NextResponse.json(
        { error: 'Invalid payload: eFlier image data is required.' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY environment variable is missing on server. Please configure your API key in API Settings.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, '');

    const candidateModels = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-2.5-flash'];
    let lastError: any = null;

    for (const model of candidateModels) {
      try {
        console.log(`Attempting eFlier extraction with model: ${model}`);
        const response = await ai.models.generateContent({
          model,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: 'image/png',
                  data: cleanBase64,
                },
              },
              {
                text: 'Analyze this Nigerian real estate marketing eFlier and extract the key listing information according to your system instructions.',
              },
            ],
          },
          config: {
            systemInstruction: SYSTEM_PROMPT_A,
            responseMimeType: 'application/json',
          },
        });

        const responseText = response.text;
        if (responseText) {
          const parsed = JSON.parse(responseText.trim());
          return NextResponse.json(parsed);
        }
      } catch (err: any) {
        console.warn(`Extraction model ${model} failed:`, err?.message || err);
        lastError = err;
      }
    }

    return NextResponse.json(
      { error: `eFlier extraction failed after model rotation. Details: ${lastError?.message || 'Server connection error'}` },
      { status: 500 }
    );
  } catch (error: any) {
    console.error('Error in eFlier extraction API:', error);
    return NextResponse.json(
      { error: `Extraction error: ${error?.message || 'Failed to process image'}` },
      { status: 500 }
    );
  }
}

