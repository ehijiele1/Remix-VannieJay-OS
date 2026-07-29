export type PropertyType = 'Land' | 'Building' | 'Duplex' | 'Apartment' | 'Commercial';

export type MessageTone = 
  | 'Premium & Aspirational' 
  | 'Urgent / Limited Availability' 
  | 'Investor Focused' 
  | 'Family Friendly';

export type TargetPlatform = 
  | 'LinkedIn' 
  | 'Facebook' 
  | 'Instagram' 
  | 'WhatsApp Status' 
  | 'All Platforms';

export type AspectRatio = '1:1' | '4:5' | '9:16' | '16:9';

export type LogoPosition = 
  | 'Top Left' 
  | 'Top Center' 
  | 'Top Right' 
  | 'Center Left' 
  | 'Center' 
  | 'Center Right' 
  | 'Bottom Left' 
  | 'Bottom Center' 
  | 'Bottom Right';

export type TextBarColor = 'White' | 'Black' | 'Navy';

export type PanDirection = 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';

export interface VaultItem {
  id: string;
  itemCode: string | null;
  headline: string;
  price: string | null;
  location: string | null;
  propertyType: PropertyType;
  bedrooms: string | null;
  developerCredit: string;
  description: string;
  photos: string[];
  lastTone: MessageTone;
  processedAt: string;
  fileFingerprint?: string;
  fileHash?: string;
  version?: number;
  variantType?: 'Original' | 'Repurposed';
  parentItemId?: string;
  captions?: PlatformCaptions;
  hashtags?: string[];
  storyboardScenes?: StoryboardScene[];
}

export interface PropertyListing {
  id: string;
  title: string;
  description: string;
  price: string | null;
  location: string | null;
  propertyType: PropertyType;
  bedrooms: string | null;
  itemCode: string | null;
  headline: string;
  businessName: string;
  developerCredit: string;
  tone: MessageTone;
  targetPlatform: TargetPlatform;
  showPrice: boolean;
  photos: string[];
  extractionNote?: string | null;
}

export interface ExtractedFlierData {
  price: string | null;
  location: string | null;
  propertyType: PropertyType;
  bedrooms: string | null;
  itemCode: string | null;
  headline: string;
  extractionNote: string | null;
}

export type PictureTemplateStyle = 'Classic' | 'Modern Pill' | 'Luxury Gold' | 'Minimal Corner' | 'eFlier Poster';

export type PropertyBannerOverlay = 
  | 'NONE' 
  | 'JUST LISTED' 
  | 'PRICE REDUCED' 
  | 'FOR SALE' 
  | 'UNDER OFFER' 
  | 'SOLD' 
  | 'FOR LEASE' 
  | 'DISTRESS SALE';

export type TransitionStyle = 'Fade' | 'Slide Right' | 'Slide Up' | 'Zoom In' | 'Motion Blur';

export interface BrandAssets {
  agencyName: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  watermarkText: string;
  phone: string;
  website: string;
}

export const DEFAULT_BRAND_ASSETS: BrandAssets = {
  agencyName: 'VannieJay Business Services',
  logoUrl: '',
  primaryColor: '#0f172a',
  secondaryColor: '#4f46e5',
  accentColor: '#f59e0b',
  fontFamily: 'Plus Jakarta Sans',
  watermarkText: 'VannieJay Marketing Engine',
  phone: '+234 800 000 0000',
  website: 'www.vanniejay.com'
};

export interface PictureOverlayConfig {
  aspectRatio: AspectRatio;
  logoPosition: LogoPosition;
  logoSize: number; // 20 - 100
  logoOpacity: number; // 0.1 - 1.0
  textBarColor: TextBarColor;
  fontSize: number; // 12 - 32
  showWatermark: boolean;
  templateStyle?: PictureTemplateStyle;
  // Canvas interactive editor & overlay options
  bannerOverlay?: PropertyBannerOverlay;
  cropOffsetX?: number; // -100 to 100
  cropOffsetY?: number; // -100 to 100
  cropZoom?: number; // 1.0 to 2.5
  // QR Code Overlay
  showQrCode?: boolean;
  qrCodeUrl?: string;
  qrPosition?: LogoPosition;
}

export const DEFAULT_PICTURE_CONFIG: PictureOverlayConfig = {
  aspectRatio: '1:1',
  logoPosition: 'Top Right',
  logoSize: 45,
  logoOpacity: 0.9,
  textBarColor: 'Navy',
  fontSize: 20,
  showWatermark: true,
  templateStyle: 'Classic',
  bannerOverlay: 'JUST LISTED',
  cropOffsetX: 0,
  cropOffsetY: 0,
  cropZoom: 1.0,
  showQrCode: false,
  qrCodeUrl: 'https://vanniejay.com/properties',
  qrPosition: 'Bottom Left',
};

export interface ScheduledPost {
  id: string;
  propertyTitle: string;
  headline: string;
  itemCode?: string | null;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  platform: TargetPlatform;
  status: 'Scheduled' | 'Published' | 'Draft';
  imagePreview?: string;
  captionExcerpt?: string;
}

export interface StoryboardScene {
  sceneNumber: number;
  imageIndex: number;
  durationSeconds: number;
  panDirection: PanDirection;
  overlayText: string;
  voiceoverNote: string;
}

export interface VideoStoryboardData {
  scenes: StoryboardScene[];
  musicMoodSuggestion: string;
}

export interface PlatformCaptions {
  linkedin?: string;
  instagram?: string;
  facebook?: string;
  whatsappStatus?: string;
}

export type ApiProviderType = 'gemini' | 'openrouter' | 'groq' | 'ollama' | 'claude' | 'opencode';

export interface ApiConfig {
  provider: ApiProviderType;
  apiKey?: string;
  baseUrl?: string;
  modelName?: string;
  backupModelName?: string;
  enableSmartRotation?: boolean;
}

export interface BatchQueueItem {
  id: string;
  file: File;
  fileName: string;
  previewUrl: string;
  status: 'queued' | 'processing' | 'completed' | 'error';
  progressMessage: string;
  extractedData?: ExtractedFlierData;
  vaultItemId?: string;
  error?: string;
}

export interface MarketingAssetsResult {

  captions: PlatformCaptions;
  hashtags: string[];
  pictureOverlayText: {
    headline: string;
    priceLine: string;
    creditLine: string;
  };
  videoStoryboard: VideoStoryboardData;
}

// Pre-seeded high quality real estate sample images (Unsplash)
export const DEMO_PHOTOS_DUPLEX = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80'
];

export const DEMO_PHOTOS_LAND = [
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1524813686514-a57563d77965?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1628624747186-a941c476b7ef?auto=format&fit=crop&w=1200&q=80'
];

export const PRESET_LISTINGS: PropertyListing[] = [
  {
    id: 'demo-duplex-01',
    title: '3-Bedroom Duplex — Ogun State Corridor',
    description: 'Ultra-modern 3-bedroom fully detached duplex featuring a spacious anteroom, contemporary fitted kitchen, marble floor finishings, all rooms ensuite, state-of-the-art security fittings, and 24/7 power supply in a gated estate.',
    price: '₦45,000,000',
    location: 'Awoyaya Axis, Ogun / Lagos Corridor',
    propertyType: 'Duplex',
    bedrooms: '3 Bedrooms Detached',
    itemCode: 'MEDORF-LK-014',
    headline: 'Contemporary 3-Bed Duplex in Prime Secured Estate',
    businessName: 'VannieJay Business Services',
    developerCredit: 'Pertinence Group',
    tone: 'Premium & Aspirational',
    targetPlatform: 'All Platforms',
    showPrice: true,
    photos: DEMO_PHOTOS_DUPLEX,
    extractionNote: 'Pre-seeded high-conversion listing for duplex properties.'
  },
  {
    id: 'demo-land-02',
    title: 'Serviced Land Plot — Lekki Axis',
    description: 'Dry 600sqm residential plot in a fast-developing commercial and residential hub. Free from government acquisition, excellent topography, perimeter fencing, instant allocation, and high ROI projection.',
    price: '₦18,500,000',
    location: 'Free Trade Zone Corridor, Ibeju-Lekki, Lagos',
    propertyType: 'Land',
    bedrooms: '600 SQM Commercial/Residential Plot',
    itemCode: 'STP-203',
    headline: 'High-Growth 600sqm Land in Ibeju-Lekki Hub',
    businessName: 'VannieJay Business Services',
    developerCredit: 'Site Tech Partnership',
    tone: 'Investor Focused',
    targetPlatform: 'All Platforms',
    showPrice: true,
    photos: DEMO_PHOTOS_LAND,
    extractionNote: 'Pre-seeded prime land banking opportunity.'
  }
];

export const AUDIO_TRACKS = [
  { id: 'none', label: 'No Music (Muted)', url: '' },
  { id: 'inspirational', label: 'Modern Inspirational Piano', url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=inspirational-background-112290.mp3' },
  { id: 'corporate', label: 'Calm Ambient Corporate', url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=ambient-corporate-18482.mp3' },
  { id: 'afrobeat', label: 'Upbeat Afro Instrumental', url: 'https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939ee3117.mp3?filename=afro-beat-1234.mp3' }
];

export type LeadStatus = 'Inquiry' | 'Viewing' | 'Negotiation' | 'Closed' | 'Lost';

export interface CampaignLead {
  id: string;
  campaignId?: string;
  listingTitle: string;
  itemCode?: string | null;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  sourcePlatform: string;
  status: LeadStatus;
  estimatedValue?: string;
  notes?: string;
  createdAt: string;
}

export const DEFAULT_PRESET_LEADS: CampaignLead[] = [
  {
    id: 'lead-01',
    listingTitle: '3-Bedroom Duplex — Ogun State Corridor',
    itemCode: 'MEDORF-LK-014',
    clientName: 'Chief Adebayo Ogundele',
    clientPhone: '+234 803 456 7890',
    clientEmail: 'adebayo.o@gmail.com',
    sourcePlatform: 'WhatsApp Status',
    status: 'Inquiry',
    estimatedValue: '₦45,000,000',
    notes: 'Requested payment plan schedule over 12 months.',
    createdAt: '2026-07-26T10:15:00Z'
  },
  {
    id: 'lead-02',
    listingTitle: '3-Bedroom Duplex — Ogun State Corridor',
    itemCode: 'MEDORF-LK-014',
    clientName: 'Dr. Florence Eze',
    clientPhone: '+234 812 987 6543',
    clientEmail: 'f.eze@healthcorp.ng',
    sourcePlatform: 'Instagram DM',
    status: 'Viewing',
    estimatedValue: '₦45,000,000',
    notes: 'Site inspection confirmed for Saturday 11am.',
    createdAt: '2026-07-25T14:30:00Z'
  },
  {
    id: 'lead-03',
    listingTitle: 'Serviced Land Plot — Lekki Axis',
    itemCode: 'STP-203',
    clientName: 'Engr. Tunde Bakare',
    clientPhone: '+234 802 111 2233',
    clientEmail: 'tbakare@infra.ng',
    sourcePlatform: 'LinkedIn Direct',
    status: 'Closed',
    estimatedValue: '₦18,500,000',
    notes: 'Outright allocation paid in full. Title deed delivered.',
    createdAt: '2026-07-20T09:00:00Z'
  },
  {
    id: 'lead-04',
    listingTitle: 'Serviced Land Plot — Lekki Axis',
    itemCode: 'STP-203',
    clientName: 'Mr. & Mrs. Kingsley Okon',
    clientPhone: '+234 809 333 4455',
    clientEmail: 'kingsley@diaspora.co.uk',
    sourcePlatform: 'Facebook Direct',
    status: 'Negotiation',
    estimatedValue: '₦18,500,000',
    notes: 'UK Diaspora buyer requesting 5% bulk discount for 2 plots.',
    createdAt: '2026-07-24T16:45:00Z'
  }
];

export interface BrandTemplatePreset {
  id: string;
  name: string;
  description?: string;
  logoPosition: LogoPosition;
  logoSize: number;
  logoOpacity: number;
  textBarColor: TextBarColor;
  fontSize: number;
  showWatermark: boolean;
  templateStyle?: PictureTemplateStyle;
  bannerOverlay?: PropertyBannerOverlay;
  showQrCode?: boolean;
  qrPosition?: LogoPosition;
  createdAt: string;
}

export const DEFAULT_BRAND_TEMPLATES: BrandTemplatePreset[] = [
  {
    id: 'preset-classic-luxury',
    name: 'Classic Luxury Corner',
    description: 'Top-Right logo with Navy price bar, JUST LISTED badge, and QR code in bottom-left.',
    logoPosition: 'Top Right',
    logoSize: 50,
    logoOpacity: 0.95,
    textBarColor: 'Navy',
    fontSize: 22,
    showWatermark: true,
    templateStyle: 'Classic',
    bannerOverlay: 'JUST LISTED',
    showQrCode: true,
    qrPosition: 'Bottom Left',
    createdAt: '2026-07-01T00:00:00Z'
  },
  {
    id: 'preset-modern-gold',
    name: 'Modern Gold VIP',
    description: 'Gold luxury pill badge with Top-Left logo and centered subtle watermark.',
    logoPosition: 'Top Left',
    logoSize: 45,
    logoOpacity: 0.9,
    textBarColor: 'Black',
    fontSize: 20,
    showWatermark: true,
    templateStyle: 'Luxury Gold',
    bannerOverlay: 'FOR SALE',
    showQrCode: false,
    qrPosition: 'Bottom Right',
    createdAt: '2026-07-02T00:00:00Z'
  },
  {
    id: 'preset-high-impact-red',
    name: 'High Impact Flash Sale',
    description: 'Red DISTRESS SALE banner with white text bar and large high-visibility logo.',
    logoPosition: 'Top Center',
    logoSize: 60,
    logoOpacity: 1.0,
    textBarColor: 'White',
    fontSize: 24,
    showWatermark: true,
    templateStyle: 'Modern Pill',
    bannerOverlay: 'DISTRESS SALE',
    showQrCode: true,
    qrPosition: 'Bottom Right',
    createdAt: '2026-07-03T00:00:00Z'
  },
  {
    id: 'preset-minimal-clean',
    name: 'Minimalist Clean Watermark',
    description: 'Clean subtle center logo with transparent watermark line and no banner overlays.',
    logoPosition: 'Center',
    logoSize: 35,
    logoOpacity: 0.5,
    textBarColor: 'Navy',
    fontSize: 18,
    showWatermark: true,
    templateStyle: 'Minimal Corner',
    bannerOverlay: 'NONE',
    showQrCode: false,
    qrPosition: 'Bottom Left',
    createdAt: '2026-07-04T00:00:00Z'
  }
];

