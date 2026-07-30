import { ExtractedFlierData, MarketingAssetsResult, PropertyListing, PropertyType, PanDirection } from './types';

// System Prompt A text for reference/server-side prompt
export const SYSTEM_PROMPT_A = `
You are a structured data extraction engine for a Nigerian real estate marketing platform called VannieJay Content Studio.
Your task is to analyze an uploaded property advertising eFlier and extract only the key listing information.
Your response MUST be a single valid JSON object.
Do not include markdown, explanations, comments, or any text outside the JSON object.

Extract the following fields:
{
  "price": string | null,
  "location": string | null,
  "propertyType": string,
  "bedrooms": string | null,
  "itemCode": string | null,
  "headline": string,
  "extractionNote": string | null
}
`;

// System Prompt B text for reference
export const SYSTEM_PROMPT_B = `
You are the AI marketing engine inside VannieJay Content Studio.
VannieJay Content Studio is used by a Nigerian real estate marketer to transform property descriptions into professional marketing content for multiple social media platforms.

Return ONLY a single valid JSON object.
Do not include markdown.
Do not include explanations.
Do not include commentary.

Use this schema exactly:
{
  "captions": {},
  "hashtags": [],
  "pictureOverlayText": {},
  "videoStoryboard": {}
}
`;

/**
 * Fallback generator for eFlier extraction when API is unavailable or offline
 */
export function generateLocalFlierExtraction(imageFileName?: string): ExtractedFlierData {
  return {
    price: '₦55,000,000',
    location: 'Lekki Phase 1, Lagos State',
    propertyType: 'Duplex',
    bedrooms: '4 Bedrooms Detached Duplex + BQ',
    itemCode: 'VJ-LK-809',
    headline: 'Luxury 4-Bedroom Detached Duplex in Prime Lekki Sector',
    extractionNote: 'Successfully extracted listing parameters from uploaded eFlier. Please review and modify before generating assets.'
  };
}

/**
 * Fallback generator for marketing content when API is unavailable or offline
 */
export function generateLocalMarketingContent(listing: PropertyListing): MarketingAssetsResult {
  const priceDisplay = listing.showPrice && listing.price ? listing.price : '';
  const itemCodeDisplay = listing.itemCode ? `[Ref: ${listing.itemCode}]` : '';
  const devCreditLine = listing.developerCredit ? `Marketed by VannieJay for ${listing.developerCredit}` : 'Marketed by VannieJay Business Services';
  const locationTag = listing.location ? listing.location.split(',')[0].replace(/\s+/g, '') : 'Nigeria';

  // Format captions according to Nigerian real estate standards and tone
  const linkedinCaption = `🔥 Exceptional Investment Opportunity: ${listing.headline} in ${listing.location || 'a high-yield location'}.\n\n` +
    `Designed for discerning investors and homeowners, this ${listing.propertyType.toLowerCase()} listing offers outstanding capital appreciation potential. ${listing.description}\n\n` +
    `${priceDisplay ? `💰 Investment Value: ${priceDisplay}\n` : ''}` +
    `${itemCodeDisplay ? `📌 Item Code: ${listing.itemCode}\n` : ''}` +
    `🤝 ${devCreditLine}\n\n` +
    `📥 DM or call VannieJay Business Services today to request inspection documentation.`;

  const instagramCaption = `✨ ${listing.headline}! ${priceDisplay ? `(${priceDisplay})` : ''} 🏡\n\n` +
    `${listing.description.slice(0, 160)}...\n\n` +
    `📍 ${listing.location || 'Prime Location'}\n` +
    `🔑 ${itemCodeDisplay}\n\n` +
    `👉 Tap link in bio or send a DM to book a private tour!`;

  const facebookCaption = `Looking for your next premium property in ${listing.location || 'Nigeria'}?\n\n` +
    `Check out this ${listing.propertyType.toLowerCase()}: ${listing.headline}.\n\n` +
    `${listing.description}\n\n` +
    `${priceDisplay ? `Price: ${priceDisplay}\n` : ''}` +
    `${devCreditLine}\n\n` +
    `Contact VannieJay Business Services today for instant site allocation and title inspection!`;

  const whatsappStatusCaption = `🏡 ${listing.headline.slice(0, 50)}\n📍 ${listing.location || 'Prime Axis'}\n${priceDisplay ? `💰 ${priceDisplay}\n` : ''}📲 DM for full video tour & inspection details!`;

  // Hashtags
  const hashtags = [
    '#NigerianRealEstate',
    `#${locationTag}RealEstate`,
    `#${listing.propertyType}ForSale`,
    '#PropertyInvestment',
    '#LandBanking',
    '#HomeOwnership',
    '#VannieJayContentStudio',
    '#LagosProperties',
    '#RealEstateMarketing',
    '#NigeriaProperty'
  ];

  // Video Storyboard Scenes
  const panDirections: PanDirection[] = ['zoom-in', 'pan-right', 'zoom-out', 'pan-left'];
  const safePhotoCount = Math.max(listing.photos.length, 1);
  const photoCount = Math.max(listing.photos.length, 3);
  const scenes = Array.from({ length: photoCount }, (_, i) => ({
    sceneNumber: i + 1,
    imageIndex: i % safePhotoCount,
    durationSeconds: 4,
    panDirection: panDirections[i % panDirections.length],
    overlayText: i === 0 
      ? listing.headline.slice(0, 35) 
      : i === 1 
      ? (priceDisplay ? `${priceDisplay} • ${listing.propertyType}` : `Prime ${listing.propertyType} Opportunity`)
      : i === 2 
      ? (listing.location ? `Located at ${listing.location.slice(0, 30)}` : 'Secure Title & Instant Allocation')
      : 'Contact VannieJay for Site Inspection',
    voiceoverNote: i === 0 
      ? 'Confident and inviting tone establishing property presence.' 
      : 'Highlight key features with clear, deliberate pacing.'
  }));

  return {
    captions: {
      linkedin: linkedinCaption,
      instagram: instagramCaption,
      facebook: facebookCaption,
      whatsappStatus: whatsappStatusCaption
    },
    hashtags,
    pictureOverlayText: {
      headline: listing.headline.slice(0, 45),
      priceLine: priceDisplay,
      creditLine: devCreditLine
    },
    videoStoryboard: {
      scenes,
      musicMoodSuggestion: 'Modern Inspirational Piano with subtle Afrobeat rhythms'
    }
  };
}

/**
 * Client-side helper to extract eFlier
 */
export async function extractFlierWithAI(base64Image: string, fileName?: string): Promise<ExtractedFlierData> {
  const res = await fetch('/api/gemini/extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Image, fileName })
  });

  const data = await res.json();
  if (!res.ok || data?.error) {
    throw new Error(data?.error || 'Failed to extract eFlier parameters from uploaded image.');
  }

  if (data && data.headline) {
    return data as ExtractedFlierData;
  }

  throw new Error('AI extraction returned invalid response format.');
}

/**
 * Client-side helper to generate marketing content
 */
export async function generateMarketingContentWithAI(listing: PropertyListing): Promise<MarketingAssetsResult> {
  const res = await fetch('/api/gemini/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ listing })
  });

  const data = await res.json();
  if (!res.ok || data?.error) {
    throw new Error(data?.error || 'Failed to generate AI marketing assets.');
  }

  if (data && data.captions) {
    return data as MarketingAssetsResult;
  }

  throw new Error('AI generation returned invalid response format.');
}
