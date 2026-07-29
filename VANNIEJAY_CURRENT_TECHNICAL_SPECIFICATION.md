# VannieJay Technical Specification: Current Architecture & Audit Document

> **Document Status:** Authoritative Technical Baseline  
> **Target Application:** VannieJay Content Studio (Real Estate Marketing & Media Automation Engine)  
> **Environment:** Next.js 15+ App Router, Full-Stack Node Runtime on Cloud Run  
> **Last Audited:** July 2026  

---

## 1. Project Overview

### 1.1 Application Purpose
**VannieJay Content Studio** is an AI-powered media studio and marketing automation engine explicitly engineered for Nigerian real estate marketers, brokers, developers, and agency agents. The platform repurposes raw property input data (text descriptions, eFlier promotional images, photos, pricing, and references) into branded, multi-channel social media assets, high-resolution watermarked images, animated video reels, multi-platform captions, and content calendars.

### 1.2 Target Users
- **Real Estate Marketers & Brokers:** Independent real estate consultants in Nigeria publishing property offers daily across social media channels.
- **Agency Marketing Teams & Content Creators:** In-house marketing staff managing property portfolios for real estate firms (e.g., Pertinence Group, Medorf, Site Tech Partnership).
- **Mobile Field Agents:** Agents on-site needing quick smartphone access to extract listing details from WhatsApp eFliers and publish immediately.

### 1.3 Current Capabilities
- **eFlier AI Vision OCR Extraction:** Upload promotional marketing fliers (PNG, JPEG, WebP) and automatically extract property parameters (Price, Location, Property Type, Bedrooms, Item Code, Headline, Developer Credit) via Gemini Vision API.
- **Multi-Platform AI Caption Generation:** Generates bespoke social media captions tailored to LinkedIn, Instagram, Facebook, and WhatsApp Status with localized Nigerian real estate phrasing, developer credits, and targeted hashtags.
- **Side-by-Side AI Tone Comparison Engine:** Allows real-time side-by-side comparison of marketing copy across 4 distinct psychological tones: *Luxury & Aspirational*, *Urgent Flash Sale*, *Investor Yield*, and *Family Sanctuary*.
- **Branded Image Canvas Studio:** Dynamic offscreen/onscreen HTML5 canvas renderer producing watermarked property photos in 1:1 (Square), 4:5 (Portrait), 9:16 (Story/Reel), and 16:9 (Landscape) ratios. Includes custom VannieJay watermark positioning across a 9-point grid, opacity sliders, and integrated listing QR code overlays for instant virtual tour links.
- **Animated Video Reel Studio:** HTML5 Canvas + MediaRecorder 9:16 vertical video reel generator. Features Ken Burns pan & zoom motion effects (`zoom-in`, `zoom-out`, `pan-left`, `pan-right`), dynamic storyboard scene editor, audio music track playback, voiceover scripts, and real-time MP4/WebM export.
- **eFlier Vault & Versioning Database:** Multi-version storage system keeping track of original listing extractions versus repurposed variants, complete with SHA-256 binary file hashing and fingerprint matching.
- **Social Direct Publisher & Content Calendar:** Interactive publishing suite supporting Web Share API, native app URL scheme direct links (WhatsApp, Instagram, LinkedIn), API webhook endpoints, and a drag-and-drop content calendar with analytics forecasting.
- **Collaborative Share Room & Client Approval:** Generates lightweight shareable client review rooms, agency approval workflows, and instant WhatsApp invitation links.
- **Bulk Zip Asset Exporter:** One-click packaging of all generated captions, images, and video specs into a single `.zip` file using `JSZip`.

### 1.4 Current Technology Stack
- **Framework:** Next.js 15.4.9 (App Router, Server Components & Client Components)
- **Runtime:** Node.js (TypeScript 5.9.3)
- **Styling & Animation:** Tailwind CSS v4 (`@tailwindcss/postcss`), `motion` (`motion/react`), `tw-animate-css`, Lucide React icons (`lucide-react`)
- **Data Visualizations:** Recharts (`recharts`)
- **AI SDK:** `@google/genai` (v2.4.0)
- **Local Persistence & Offline Storage:** HTML5 LocalStorage + IndexedDB (`idbStore.ts` key-value wrapper)
- **Image & Video Rendering:** HTML5 Canvas 2D API, MediaRecorder API
- **Archive Exporter:** JSZip (`jszip` v3.10.1)

---

## 2. System Architecture

### 2.1 Frontend Architecture
The client application is built as a Single Page Application (SPA) inside Next.js App Router (`/app/page.tsx`). Tab navigation is maintained in local React state (`ActiveTab`), offering zero-latency transitions between six primary workspace modules:
1. `ModulePropertyInput.tsx` (Property Input & AI eFlier Extraction)
2. `ModulePictureGenerator.tsx` (Branded Picture Generator)
3. `ModuleVideoGenerator.tsx` (Video Reel Studio)
4. `ModuleCaptionSuite.tsx` (Multi-Platform Caption & Tone Comparison Engine)
5. `ModuleAnalytics.tsx` (Marketing Performance Analytics)
6. `ModuleContentCalendar.tsx` (Content Scheduling & Calendar)

### 2.2 Backend Architecture
Server-side logic uses Next.js Route Handlers (`app/api/*`). The API server acts as a secure, full-stack proxy between client-side components and Google Gemini API services.
- **API Proxy Pattern:** Keeps sensitive API keys (`GEMINI_API_KEY`) strictly server-side.
- **Headers & Identity:** Injects `User-Agent: aistudio-build` header into Google GenAI client HTTP options.

### 2.3 API Routes
- `POST /api/gemini/extract`
  - **Purpose:** Receives base64 eFlier promotional image, cleans headers, executes Gemini Vision API extraction with model rotation fallback, returns structured JSON.
  - **File:** `/app/api/gemini/extract/route.ts`
- `POST /api/gemini/generate`
  - **Purpose:** Receives property listing parameters, executes Gemini content generation with system instruction B, returns platform captions, hashtags, picture overlay text, and video storyboard scenes.
  - **File:** `/app/api/gemini/generate/route.ts`

### 2.4 Database & Storage
- **Primary Data Persistence:** HTML5 `localStorage` for application preferences, brand kit, theme state (`dark`/`light`), and saved listing metadata (`vanniejay_listing`, `vanniejay_eflier_vault`, `vanniejay_brand_assets`).
- **Binary & High-Capacity Storage:** Custom IndexedDB key-value store (`/lib/idbStore.ts`, database `vanniejay-content-studio`, store `kv`) used to store large base64 image strings without blowing past `localStorage` 5MB quota limits.

### 2.5 Authentication
- **Current State:** Unauthenticated client-side studio designed for single-user agency execution or local workspace operation. No user login database is attached.

### 2.6 File Handling
- Client-side image reading via HTML5 `FileReader` API.
- Automatic image downsizing & transparency re-encoding (`lib/logoUtils.ts`) resizing custom logos to max 512px.
- In-memory SHA-256 file hashing via Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`).
- Offscreen DOM canvas generation converting rendered graphics to PNG Blobs (`canvas.toBlob(...)`).

### 2.7 Third-Party Integrations
- **Google Gemini API (`@google/genai`):** Used for vision extraction (`gemini-3.6-flash`, `gemini-3.5-flash`, `gemini-2.5-flash`) and natural language marketing copy.
- **QR Server API (`api.qrserver.com`):** Generates listing QR code overlays for property tour landing pages and direct WhatsApp links.
- **Unsplash CDN:** Fallback demo property imagery URLs.

---

## 3. Complete Feature Inventory

### Feature 1: eFlier Vision AI Extraction
- **Purpose:** Automatically parse advertising eFliers uploaded by agents and convert image text into structured property records.
- **User Workflow:** User drags eFlier image into the dropzone in `ModulePropertyInput.tsx` -> clicks "Extract Listing with AI" -> API calls `/api/gemini/extract` -> fields populate in listing form.
- **Frontend Components:** `ModulePropertyInput.tsx`
- **Backend/API:** `POST /api/gemini/extract`
- **Dependencies:** `@google/genai`, `SYSTEM_PROMPT_A`
- **Current Limitations:** Requires clear eFlier text; heavy stylized fonts or low-resolution compressed WhatsApp images may fall back to default values or trigger manual edits.

### Feature 2: Multi-Platform Caption Suite & Side-by-Side Tone Comparison
- **Purpose:** Generate and compare tailored real estate marketing copy across LinkedIn, Instagram, Facebook, and WhatsApp.
- **User Workflow:** User navigates to Caption Suite tab -> views platform tabs -> toggles "Compare Tones Side-by-Side" -> selects Tone A (e.g., Luxury) and Tone B (e.g., Urgent) -> reviews character counts and copies text.
- **Frontend Components:** `ModuleCaptionSuite.tsx`
- **Backend/API:** `POST /api/gemini/generate` (or local fallback generator `generateLocalMarketingContent`)
- **Dependencies:** `lucide-react`, `motion`
- **Current Limitations:** Platform character limits are soft-checked in UI; no live connection to social account APIs.

### Feature 3: Branded Picture Overlay Generator
- **Purpose:** Create professional watermarked property graphics with pricing bars, logo overlays, and QR codes.
- **User Workflow:** User selects photo in `ModulePictureGenerator.tsx` -> chooses aspect ratio (1:1, 4:5, 9:16, 16:9) -> configures text bar color, logo opacity/size/position, QR code destination -> previews on canvas -> downloads PNG.
- **Frontend Components:** `ModulePictureGenerator.tsx`
- **Backend/API:** None (100% Client-Side HTML5 Canvas rendering via `lib/pictureRenderer.ts`).
- **Dependencies:** `lib/canvasText.ts`, `lib/pictureRenderer.ts`
- **Current Limitations:** Multi-photo bulk exports require background zip rendering which can take several seconds on mobile browsers.

### Feature 4: Animated Video Reel Generator
- **Purpose:** Turn static property photos into motion video stories with Ken Burns pan/zoom animations, music, and voiceover cues.
- **User Workflow:** User opens `ModuleVideoGenerator.tsx` -> configures scene durations and pan directions -> selects background music track -> previews video playback -> clicks "Export Reel Video" -> MediaRecorder records canvas to MP4/WebM.
- **Frontend Components:** `ModuleVideoGenerator.tsx`
- **Backend/API:** None (100% Client-Side Canvas + MediaRecorder API via `lib/videoRenderer.ts`).
- **Dependencies:** `lib/videoRenderer.ts`, MediaRecorder API
- **Current Limitations:** Video export happens in real-time (e.g., a 16-second reel takes 16 seconds to record in browser); browser tab must remain active during export.

### Feature 5: eFlier Vault & Version Control
- **Purpose:** Track past listing extractions, compare original extractions vs repurposed versions, and restore historical assets.
- **User Workflow:** User uploads an eFlier -> system computes SHA-256 file hash -> compares with existing vault records -> shows "Version 1 (Original)" vs "Version 2 (Repurposed)" badge -> allows 1-click workspace restoration.
- **Frontend Components:** `ModulePropertyInput.tsx` (Vault tab)
- **Backend/API:** None (Client-side localStorage + Web Crypto API).
- **Dependencies:** `lib/vault-service.ts`
- **Current Limitations:** Clearing browser cache erases stored vault items unless exported.

### Feature 6: Social Direct Publisher & Content Calendar
- **Purpose:** Schedule and publish property marketing posts across social channels.
- **User Workflow:** User opens Content Calendar tab -> views drag-and-drop days -> clicks "Direct Social Publisher" -> selects destination platform -> launches Web Share API or deep-link native mobile app URL schemes.
- **Frontend Components:** `ModuleContentCalendar.tsx`, `SocialDirectPublisherModal.tsx`, `MobileQuickShareDock.tsx`
- **Backend/API:** Webhooks endpoint configuration input (optional custom URL).
- **Dependencies:** Web Share API, Native App URL Schemes (`whatsapp://`, `instagram://`, `linkedin://`)
- **Current Limitations:** Native direct posting without manual user paste relies on Web Share API or deep links due to lack of OAuth token backends.

---

## 4. Frontend Architecture

### 4.1 Folder Structure
```
├── app/
│   ├── api/
│   │   └── gemini/
│   │       ├── extract/route.ts
│   │       └── generate/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AndroidApkModal.tsx
│   ├── ApiSettingsModal.tsx
│   ├── BrandAssetsModal.tsx
│   ├── BulkExportModal.tsx
│   ├── CollaborativeShareRoomModal.tsx
│   ├── Header.tsx
│   ├── KeyboardShortcutsModal.tsx
│   ├── MobileQuickShareDock.tsx
│   ├── ModuleAnalytics.tsx
│   ├── ModuleCaptionSuite.tsx
│   ├── ModuleContentCalendar.tsx
│   ├── ModulePictureGenerator.tsx
│   ├── ModulePropertyInput.tsx
│   ├── ModuleVideoGenerator.tsx
│   ├── Sidebar.tsx
│   └── SocialDirectPublisherModal.tsx
├── lib/
│   ├── ai-service.ts
│   ├── audit.ts
│   ├── brand-service.ts
│   ├── canvasText.ts
│   ├── idbStore.ts
│   ├── logoUtils.ts
│   ├── pictureRenderer.ts
│   ├── types.ts
│   ├── utils.ts
│   ├── vault-service.ts
│   └── videoRenderer.ts
├── public/
│   ├── logo.png
│   ├── favicon.ico
│   └── manifests / assets
├── metadata.json
├── package.json
└── tsconfig.json
```

### 4.2 State Management
- **Central Workspace State (`app/page.tsx`):** Maintains active tab, active `listing` object, `captions`, `hashtags`, `storyboardScenes`, theme, and modal toggles.
- **Persistence Synchronization:** React `useEffect` hooks automatically sync changes to `localStorage` key `vanniejay_listing`.
- **Custom Event Bus (`lib/logoUtils.ts`):** `CustomEvent('vanniejay:logo-updated')` broadcasts custom logo changes across all mounted components without prop drilling.

### 4.3 Utilities
- `lib/pictureRenderer.ts`: Canvas dimensions math, aspect ratio bounding, text wrapping, 9-grid overlay positioning, PNG blob exporter.
- `lib/videoRenderer.ts`: Ken Burns animation math, storyboard image preloader, pure frame drawing, MediaRecorder MIME type selector.
- `lib/canvasText.ts`: Multiline text wrapping engine with text clipping and trailing ellipsis (`...`) handling.
- `lib/idbStore.ts`: IndexedDB promise-based key-value wrapper.
- `lib/vault-service.ts`: File fingerprinting, SHA-256 calculation, eFlier version management.
- `lib/audit.ts`: Readiness audit checklist calculator (`computeAuditItems`).

### 4.4 Styling Approach
- **Tailwind CSS v4:** Global import `@import "tailwindcss";` in `/app/globals.css`.
- **Dark Mode Strategy:** Class-based dark mode (`document.documentElement.classList.add('dark')`).
- **Typography Pairing:** High-contrast Sora display font (`font-heading`) paired with Inter for body text and JetBrains Mono for property item codes and developer credits.

---

## 5. AI Integration Architecture

### 5.1 AI Provider & SDK
- **Provider:** Google Gemini API
- **SDK:** `@google/genai` (v2.4.0)

### 5.2 Model Rotation Hierarchy
To prevent application failure during rate limits or model deprecation, both server API routes employ a sequential **Smart Model Rotation** strategy:
1. Primary: `gemini-3.6-flash`
2. Fallback 1: `gemini-3.5-flash`
3. Fallback 2: `gemini-2.5-flash`

### 5.3 Vision eFlier Extraction (`/api/gemini/extract`)
- **System Instruction (`SYSTEM_PROMPT_A`):**
  ```
  You are a structured data extraction engine for a Nigerian real estate marketing platform called VannieJay Content Studio.
  Your task is to analyze an uploaded property advertising eFlier and extract only the key listing information.
  Your response MUST be a single valid JSON object.
  ```
- **Input Format:** Clean base64 image string (`data:image/png;base64,...`) sent via JSON POST payload.
- **Output Schema:**
  ```json
  {
    "price": "string | null",
    "location": "string | null",
    "propertyType": "string",
    "bedrooms": "string | null",
    "itemCode": "string | null",
    "headline": "string",
    "extractionNote": "string | null"
  }
  ```

### 5.4 Content Generation (`/api/gemini/generate`)
- **System Instruction (`SYSTEM_PROMPT_B`):**
  ```
  You are the AI marketing engine inside VannieJay Content Studio.
  Transform property descriptions into professional marketing content for multiple social media platforms.
  Return ONLY a single valid JSON object.
  ```
- **Output Schema:**
  ```json
  {
    "captions": {
      "linkedin": "string",
      "instagram": "string",
      "facebook": "string",
      "whatsappStatus": "string"
    },
    "hashtags": ["string"],
    "pictureOverlayText": {
      "headline": "string",
      "priceLine": "string",
      "creditLine": "string"
    },
    "videoStoryboard": {
      "scenes": [
        {
          "sceneNumber": 1,
          "imageIndex": 0,
          "durationSeconds": 4,
          "panDirection": "zoom-in | pan-right | zoom-out | pan-left",
          "overlayText": "string",
          "voiceoverNote": "string"
        }
      ],
      "musicMoodSuggestion": "string"
    }
  }
  ```

### 5.5 Fallback Mechanism
If server API route calls fail or the user operates offline, the client seamlessly invokes `generateLocalFlierExtraction()` or `generateLocalMarketingContent()` in `lib/ai-service.ts`, ensuring zero UI blockage.

---

## 6. Image Processing System

### 6.1 Upload & Processing Flow
1. User selects property photos or logo files via drag-and-drop or file picker.
2. Logos are resized via HTML5 Canvas in `lib/logoUtils.ts` down to max 512px and encoded as transparent PNGs.
3. Property photos are stored in IndexedDB (`lib/idbStore.ts`) to prevent browser storage quota crashes.

### 6.2 Canvas Rendering Pipeline (`lib/pictureRenderer.ts`)
- **Dimensions:**
  - `1:1`: 1080 x 1080 px
  - `4:5`: 1080 x 1350 px
  - `9:16`: 1080 x 1920 px
  - `16:9`: 1920 x 1080 px
- **Text Bar Overlay:** Solid or translucent color band (`rgba(10,37,64,0.92)` Navy, White, or Black) rendered at bottom 20% height of canvas.
- **Watermark Positioning:** 9-grid overlay position placement (`Top Left`, `Top Center`, `Top Right`, `Center Left`, `Center`, `Center Right`, `Bottom Left`, `Bottom Center`, `Bottom Right`).
- **QR Code Overlay:** Fetches QR image from `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=...`, renders rounded white badge with micro-label `"SCAN TO TOUR"`.

---

## 7. Video Generation System

### 7.1 Architecture & Workflow
- **Canvas Resolution:** 1080 x 1920 px (9:16 vertical Reel aspect ratio).
- **Frame Rate:** 30 FPS playback loop driven by `requestAnimationFrame`.
- **Preloader Pattern:** `preloadStoryboardImages()` in `lib/videoRenderer.ts` decodes all listing photos before rendering starts, eliminating dropped/blank frames.

### 7.2 Motion Engine (Ken Burns Effect)
Per-frame transformation math applies smooth interpolation based on active scene progress (`0.0` to `1.0`):
- `zoom-in`: `scale = 1.0 + progress * 0.18`
- `zoom-out`: `scale = 1.18 - progress * 0.18`
- `pan-left`: `shiftX = (progress - 0.5) * (width * 0.1)`
- `pan-right`: `shiftX = (0.5 - progress) * (width * 0.1)`

### 7.3 MediaRecorder Export
- **MIME Selection (`pickBestRecorderMimeType()`):** Tests `video/mp4;codecs=avc1`, `video/mp4`, `video/webm;codecs=vp9`, `video/webm;codecs=vp8`, and `video/webm`.
- **Real-Time Capture:** `canvas.captureStream(30)` feeds `MediaRecorder`, collecting chunks into Blob output upon completion.

---

## 8. Social Publishing System

### 8.1 Supported Platforms
- LinkedIn
- Instagram (Posts & Stories)
- Facebook Pages
- WhatsApp Status & Direct Chat
- SEO Meta Tags / Website

### 8.2 Posting Workflows
- **Native Web Share API:** Invokes `navigator.share()` on mobile devices, sharing generated text and PNG blobs directly to native apps.
- **Deep-Link App Schemes:**
  - WhatsApp: `https://wa.me/?text=...` or `whatsapp://send?text=...`
  - Instagram: Opens app with copied caption buffer.
  - LinkedIn: `https://www.linkedin.com/sharing/share-offsite/?url=...`
- **Webhook Integration:** Allows agents to configure custom POST endpoints (e.g., Zapier, Make.com, or agency CRMs) in `SocialDirectPublisherModal.tsx`.

---

## 9. Data Models

### 9.1 Core Types (`lib/types.ts`)

```typescript
export type PropertyType = 'Duplex' | 'Bungalow' | 'Terrace' | 'Land' | 'Commercial' | 'Apartment';
export type MessageTone = 'Premium & Aspirational' | 'Urgent Flash Sale' | 'Investor Focused' | 'Family Sanctuary';
export type AspectRatio = '1:1' | '4:5' | '9:16' | '16:9';

export type LogoPosition = 
  | 'Top Left' | 'Top Center' | 'Top Right' 
  | 'Center Left' | 'Center' | 'Center Right' 
  | 'Bottom Left' | 'Bottom Center' | 'Bottom Right';

export interface PropertyListing {
  id: string;
  headline: string;
  price: string | null;
  location: string | null;
  propertyType: PropertyType;
  bedrooms: string | null;
  itemCode: string | null;
  developerCredit: string;
  description: string;
  photos: string[];
  showPrice: boolean;
  tone: MessageTone;
  targetPlatform: string;
}

export interface PlatformCaptions {
  linkedin: string;
  instagram: string;
  facebook: string;
  whatsappStatus: string;
}

export interface StoryboardScene {
  sceneNumber: number;
  imageIndex: number;
  durationSeconds: number;
  panDirection: 'zoom-in' | 'pan-right' | 'zoom-out' | 'pan-left';
  overlayText: string;
  voiceoverNote: string;
}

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

export interface BrandAssets {
  agencyName: string;
  tagline: string;
  phonePrimary: string;
  phoneSecondary: string;
  websiteUrl: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  socialHandles: {
    instagram: string;
    linkedin: string;
    facebook: string;
    whatsapp: string;
  };
}
```

---

## 10. Environment Configuration

### 10.1 Required Environment Variables
- `GEMINI_API_KEY`: Required server-side secret key for Google Gemini API access.
- `APP_URL`: Required runtime URL for Cloud Run hosting environment and share links.

### 10.2 Service Requirements
- Node.js runtime environment supporting ES2022+ type stripping and Next.js 15 App Router server handlers.

---

## 11. Dependencies Analysis

```json
{
  "dependencies": {
    "@google/genai": "^2.4.0",        // Official Google GenAI SDK for Gemini 3.5/3.6/2.5 models
    "@hookform/resolvers": "^5.2.1",  // React Hook Form validation schemas
    "autoprefixer": "^10.4.21",       // PostCSS vendor prefixer
    "class-variance-authority": "^0.7.1", // Tailwind CSS component variants
    "clsx": "^2.1.1",                 // Utility for conditional classnames
    "jszip": "^3.10.1",               // Zip archiving for bulk asset exports
    "lucide-react": "^0.553.0",       // Comprehensive vector icon library
    "motion": "^12.23.24",            // Production animation engine for React (Framer Motion replacement)
    "next": "^15.4.9",                // Next.js Web Framework
    "postcss": "^8.5.6",              // CSS transformation tool
    "react": "^19.2.1",               // Core UI Library
    "react-dom": "^19.2.1",           // React DOM Renderer
    "recharts": "^3.10.0",            // SVG Data charting library for Analytics module
    "tailwind-merge": "^3.3.1"        // Merging Tailwind class names without specificity conflicts
  }
}
```

---

## 12. Current User Experience Flow

```
+-----------------------------------------------------------------------------------+
| STEP 1: Property Input & eFlier Ingestion                                         |
| User selects preset OR uploads marketing eFlier image.                           |
| Gemini Vision AI extracts Price, Location, Type, Code, and Headline automatically.|
| Property readiness audit updates in real-time.                                   |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| STEP 2: One-Click Content Generation                                              |
| User clicks "Generate Marketing Assets" (or Ctrl+G).                              |
| System calls Gemini API, creates multi-platform copy, hashtags, & storyboard.     |
| Entry is saved into eFlier Vault with versioning (Version 1 Original).            |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| STEP 3: Visual & Video Asset Studio Customization                                 |
| - Picture Studio: User selects aspect ratio, adjusts 9-grid watermark placement,   |
|   sets bar color, and toggles QR Code tour links.                                 |
| - Video Studio: User previews Ken Burns motion reel, adjusts timing, adds music, |
|   and records video export (MP4/WebM).                                            |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| STEP 4: Caption Polish & Side-by-Side Tone Comparison                             |
| User switches to Caption Suite -> toggles "Compare Tones Side-by-Side".           |
| Compares "Luxury" vs "Urgent" vs "Investor" messaging side-by-side.               |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| STEP 5: Multi-Channel Publishing & Bulk Zip Export                               |
| User schedules posts in Content Calendar -> clicks Direct Publisher for Web Share |
| or WhatsApp scheme -> OR executes Bulk Zip Export for full media package.        |
+-----------------------------------------------------------------------------------+
```

---

## 13. Known Issues & Technical Debt

1. **Real-Time Video Recording Duration:** Canvas video export uses browser `MediaRecorder` which captures canvas streams in 1:1 real time. A 20-second video reel takes exactly 20 seconds to compile.
2. **Local Storage Quota Limits:** Large base64 image strings stored in `localStorage` can trigger `QuotaExceededError`. While property photos use IndexedDB (`lib/idbStore.ts`), vault history containing embedded base64 strings could eventually exhaust local storage if heavily populated.
3. **Cross-Origin Canvas Image Taint:** Loading external image URLs without `crossOrigin="anonymous"` headers will taint the canvas, blocking `.toDataURL()` or `.toBlob()` calls.
4. **OAuth Social Posting Absence:** Current posting uses native client links, deep links, or Web Share API rather than direct OAuth API tokens (Meta Graph API / LinkedIn Share API).

---

## 14. Rebuild Recommendations

Based strictly on technical architecture analysis:

### 14.1 What Should Be Preserved
- **Smart Model Rotation Strategy:** The `gemini-3.6-flash` -> `gemini-3.5-flash` -> `gemini-2.5-flash` fallback loop in Next.js server route handlers.
- **Offscreen Canvas Rendering Engines:** The synchronous pure draw functions (`drawPictureOverlay`, `drawVideoFrame`) and multiline wrapping engine (`drawWrappedText`).
- **IndexedDB Photo Architecture:** Storing heavy binary images in IndexedDB rather than `localStorage`.
- **eFlier Vault SHA-256 Versioning:** Hash comparison matching original vs repurposed versions.

### 14.2 What Should Be Rewritten
- **Server-Side Video Rendering Pipeline:** Migrate video generation from browser-side `MediaRecorder` to an asynchronous server queue using `FFmpeg` or Node canvas rendering.
- **Direct Database Storage:** Replace client-side `localStorage` vault storage with a centralized PostgreSQL (Cloud SQL) or Firestore backend for multi-device sync.

### 14.3 What Should Be Replaced
- **Client-Side Deep Linking:** Replace simple Web Share deep links with authenticated Meta Graph API and LinkedIn API posting pipelines for direct scheduling.

---

## 15. Migration Notes

To rebuild this application in an enterprise software engineering team while preserving 100% functional parity:
1. **Maintain Next.js 15 App Router Structure:** Keep API proxy routes `/api/gemini/extract` and `/api/gemini/generate` to isolate Gemini API keys on the server.
2. **Re-use Data Contracts & Interfaces:** Standardize on `PropertyListing`, `PlatformCaptions`, `PictureOverlayConfig`, `StoryboardScene`, and `VaultItem` contracts defined in `/lib/types.ts`.
3. **Preserve Canvas Layout Calculations:** Ensure canvas dimensions (`1080x1080`, `1080x1350`, `1080x1920`, `1920x1080`), 20% bottom text bar ratio, and 9-grid overlay math are strictly preserved for pixel-perfect brand asset exports.
