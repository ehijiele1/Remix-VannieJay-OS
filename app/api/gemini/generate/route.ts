import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT_B } from '@/lib/ai-service';
import { validateApiPayload, sanitizeListing } from '@/lib/security-utils';

export async function POST(req: NextRequest) {
  let body: any = null;
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    body = await req.json();

    const validation = validateApiPayload(body);
    if (!validation.isValid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const rawListing = body?.listing;

    if (!rawListing) {
      return NextResponse.json(
        { error: 'Invalid payload: Property listing data is required.' },
        { status: 400 }
      );
    }

    const listing = sanitizeListing(rawListing);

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

    const userPrompt = `
Generate marketing assets for this Nigerian real estate listing:
- Property Description: ${listing.description}
- Developer / Client Credit: ${listing.developerCredit || 'None'}
- Item Code: ${listing.itemCode || 'None'}
- Property Type: ${listing.propertyType}
- Message Tone: ${listing.tone}
- Target Platforms: ${listing.targetPlatform}
- Show Price: ${listing.showPrice}
- Supplied Price: ${listing.price || 'Not provided'}
- Location: ${listing.location || 'Not provided'}
- Headline: ${listing.headline || 'None'}
- Photo Count: ${listing.photos?.length || 3}
`;

    // Smart Rotation Models list
    const candidateModels = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-2.5-flash'];
    let lastError: any = null;

    for (const model of candidateModels) {
      try {
        console.log(`Attempting content generation with model: ${model}`);
        const response = await ai.models.generateContent({
          model,
          contents: userPrompt,
          config: {
            systemInstruction: SYSTEM_PROMPT_B,
            responseMimeType: 'application/json',
          },
        });

        const responseText = response.text;
        if (responseText) {
          const parsed = JSON.parse(responseText.trim());
          return NextResponse.json(parsed);
        }
      } catch (err: any) {
        console.warn(`Model ${model} failed or rate limited:`, err?.message || err);
        lastError = err;
        // Continue to next model in rotation
      }
    }

    return NextResponse.json(
      { error: `AI Generation failed after model rotation. Details: ${lastError?.message || 'Server connection error'}` },
      { status: 500 }
    );
  } catch (error: any) {
    console.error('Error in marketing generation API:', error);
    return NextResponse.json(
      { error: `AI Service Error: ${error?.message || 'Unknown generation failure'}` },
      { status: 500 }
    );
  }
}

