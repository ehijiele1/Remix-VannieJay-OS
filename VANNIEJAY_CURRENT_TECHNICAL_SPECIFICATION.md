# VannieJay Technical Specification: Current Architecture & Audit Document

> **Document Status:** Authoritative Technical Baseline  
> **Target Application:** VannieJay Content Studio (Real Estate Marketing & Media Automation Engine)  
> **Environment:** Next.js 15+ App Router, Full-Stack Node Runtime on Cloud Run  
> **Last Audited:** July 2026 (Version 1.2.0)  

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
- **Bulk Property Portfolio Editor:** Single vs. Bulk Property Mode switcher allowing agents to manage multiple listings simultaneously with inline table editing, multi-select rows, real-time search filtering, CSV import (`FileReader`), and CSV export.
- **Multi-Platform AI Caption Generation:** Generates bespoke social media captions tailored to LinkedIn, Instagram, Facebook, and WhatsApp Status with localized Nigerian real estate phrasing, developer credits, and targeted hashtags.
- **Side-by-Side AI Tone Comparison Engine:** Allows real-time side-by-side comparison of marketing copy across 4 distinct psychological tones: *Luxury & Aspirational*, *Urgent Flash Sale*, *Investor Yield*, and *Family Sanctuary*.
- **Branded Image Canvas Studio & Draggable Gallery:** Dynamic offscreen/onscreen HTML5 canvas renderer producing watermarked property photos in 1:1 (Square), 4:5 (Portrait), 9:16 (Story/Reel), and 16:9 (Landscape) ratios. Features an interactive **Draggable & Reorderable Photo Gallery** with thumbnail drag-and-drop, quick move controls, and primary cover selection.
- **Animated Video Reel Studio:** HTML5 Canvas + MediaRecorder 9:16 vertical video reel generator. Features Ken Burns pan & zoom motion effects (`zoom-in`, `zoom-out`, `pan-left`, `pan-right`), dynamic storyboard scene editor, audio music track playback, voiceover scripts, and real-time MP4/WebM export.
- **eFlier Vault & Versioning Database:** Multi-version storage system keeping track of original listing extractions versus repurposed variants, complete with SHA-256 binary file hashing and fingerprint matching.
- **Social Direct Publisher & Content Calendar:** Interactive publishing suite supporting Web Share API, native app URL scheme direct links (WhatsApp, Instagram, LinkedIn), API webhook endpoints, and a drag-and-drop content calendar with analytics forecasting.
- **Collaborative Share Room & Client Approval:** Generates lightweight shareable client review rooms, agency approval workflows, and instant WhatsApp invitation links.
- **Bulk Zip Asset Exporter:** One-click packaging of all generated captions, images, and video specs into a single `.zip` file using `JSZip`.
- **Real-Time Auto-Save Status Indicator:** Dynamic header status badge displaying `Saving...` with an animated spinner when state is updating and `Changes saved` with exact timestamp upon completion.

### 1.4 Current Technology Stack
- **Framework:** Next.js 15.4.9 (App Router, Server Components & Client Components)
- **Runtime:** Node.js (TypeScript 5.9.3)
- **Styling & Animation:** Tailwind CSS v4 (`@tailwindcss/postcss`), `motion` (`motion/react`), `tw-animate-css`, Lucide React icons (`lucide-react`)
- **Data Visualizations:** Recharts (`recharts`)
- **AI SDK:** `@google/genai` (v2.4.0)
- **Local Persistence & Offline Storage:** HTML5 LocalStorage + IndexedDB (`idbStore.ts` key-value wrapper) + Firebase Firestore
- **Image & Video Rendering:** HTML5 Canvas 2D API, MediaRecorder API
- **Archive Exporter:** JSZip (`jszip` v3.10.1)

---

## 2. System Architecture

### 2.1 Frontend Architecture
The client application is built as a Single Page Application (SPA) inside Next.js App Router (`/app/page.tsx`). Tab navigation is maintained in local React state (`ActiveTab`), offering zero-latency transitions between six primary workspace modules:
1. `ModulePropertyInput.tsx` (Property Input, eFlier Extraction & Bulk Portfolio Editor)
2. `ModulePictureGenerator.tsx` (Branded Picture Generator & Draggable Photo Gallery)
3. `ModuleVideoGenerator.tsx` (Video Reel Studio)
4. `ModuleCaptionSuite.tsx` (Multi-Platform Caption & Tone Comparison Engine)
5. `ModuleAnalytics.tsx` (Marketing Performance Analytics & CRM Lead Tracker)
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
- **Primary Data Persistence:** HTML5 `localStorage` for application preferences, brand kit, theme state (`dark`/`light`), and saved listing metadata (`vanniejay_listing`, `vanniejay_eflier_vault`, `vanniejay_brand_assets`). Includes debounced state saving with real-time feedback in `Header.tsx`.
- **Binary & High-Capacity Storage:** Custom IndexedDB key-value store (`/lib/idbStore.ts`, database `vanniejay-content-studio`, store `kv`) used to store large base64 image strings without blowing past `localStorage` 5MB quota limits.
- **Cloud Persistence:** Firebase Firestore integration (`lib/firebase.ts`, `lib/data-service.ts`) for multi-device sync and lead management.

### 2.5 File Handling
- Client-side image reading via HTML5 `FileReader` API for property photos and CSV files.
- Automatic image downsizing & transparency re-encoding (`lib/logoUtils.ts`) resizing custom logos to max 512px.
- In-memory SHA-256 file hashing via Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`).
- Offscreen DOM canvas generation converting rendered graphics to PNG Blobs (`canvas.toBlob(...)`).

---

## 3. Complete Feature Inventory

### Feature 1: eFlier Vision AI Extraction
- **Purpose:** Automatically parse advertising eFliers uploaded by agents and convert image text into structured property records.
- **User Workflow:** User drags eFlier image into dropzone -> clicks "Extract Listing with AI" -> API calls `/api/gemini/extract` -> fields populate in listing form.
- **Frontend Components:** `ModulePropertyInput.tsx`
- **Backend/API:** `POST /api/gemini/extract`
- **Dependencies:** `@google/genai`, `SYSTEM_PROMPT_A`

### Feature 2: Bulk Property Portfolio Editor & CSV Tooling
- **Purpose:** Manage, inline-edit, search, and batch-process multiple real estate listings simultaneously.
- **User Workflow:** User toggles "Bulk Property Edit" mode in `ModulePropertyInput.tsx` -> views multi-listing data table -> edits inline fields (Headline, Price, Location, Code, Type, Bedrooms) -> imports or exports CSV files -> selects active workspace listing with 1-click "Load Active".
- **Frontend Components:** `ModulePropertyInput.tsx`
- **Backend/API:** Client-side CSV parsing & local/cloud state sync.

### Feature 3: Multi-Platform Caption Suite & Tone Comparison
- **Purpose:** Generate and compare tailored real estate marketing copy across LinkedIn, Instagram, Facebook, and WhatsApp.
- **User Workflow:** User navigates to Caption Suite -> views platform cards -> toggles "Compare Tones Side-by-Side" -> compares Luxury vs. Urgent messaging -> uses 1-click "Copy Caption" buttons.
- **Frontend Components:** `ModuleCaptionSuite.tsx`
- **Backend/API:** `POST /api/gemini/generate`

### Feature 4: Branded Picture Overlay Generator & Draggable Photo Gallery
- **Purpose:** Create professional watermarked property graphics with pricing bars, logo overlays, QR codes, and custom image reordering.
- **User Workflow:** User selects photo in `ModulePictureGenerator.tsx` -> drags thumbnails to reorder or sets primary cover photo -> selects aspect ratio (1:1, 4:5, 9:16, 16:9) -> configures text bar color, logo watermark opacity/size/grid position, QR code destination -> downloads PNG.
- **Frontend Components:** `ModulePictureGenerator.tsx`
- **Dependencies:** `lib/canvasText.ts`, `lib/pictureRenderer.ts`

### Feature 5: Animated Video Reel Generator
- **Purpose:** Turn static property photos into motion video stories with Ken Burns pan/zoom animations, music, and voiceover cues.
- **User Workflow:** User opens `ModuleVideoGenerator.tsx` -> configures scene durations and pan directions -> selects background music track -> previews video playback -> clicks "Export Reel Video" -> MediaRecorder records canvas to MP4/WebM.
- **Frontend Components:** `ModuleVideoGenerator.tsx`
- **Dependencies:** `lib/videoRenderer.ts`, MediaRecorder API

### Feature 6: Real-Time Auto-Save Status Indicator
- **Purpose:** Provide instant visual feedback to users when changes are being saved to storage.
- **User Workflow:** User edits any property field or listing asset -> `Header.tsx` updates status badge to `Saving...` with an animated spinner -> upon debounced save completion, badge switches to `Changes saved` with timestamp.
- **Frontend Components:** `Header.tsx`, `app/page.tsx`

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
│   ├── BrandTemplatesModal.tsx
│   ├── BulkExportModal.tsx
│   ├── CollaborativeShareRoomModal.tsx
│   ├── Header.tsx
│   ├── HubSpotSyncModal.tsx
│   ├── KeyboardShortcutsModal.tsx
│   ├── LeadTrackerModule.tsx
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
│   ├── data-service.ts
│   ├── firebase.ts
│   ├── idbStore.ts
│   ├── logoUtils.ts
│   ├── pictureRenderer.ts
│   ├── types.ts
│   ├── utils.ts
│   ├── vault-service.ts
│   └── videoRenderer.ts
├── public/
│   ├── logo.png
│   └── favicon.ico
├── metadata.json
├── package.json
└── tsconfig.json
```

---

## 5. AI Integration Architecture

### 5.1 AI Provider & SDK
- **Provider:** Google Gemini API
- **SDK:** `@google/genai` (v2.4.0)

### 5.2 Model Rotation Hierarchy
To prevent application failure during rate limits or model deprecation, server API routes employ a sequential **Smart Model Rotation** strategy:
1. Primary: `gemini-3.6-flash`
2. Fallback 1: `gemini-3.5-flash`
3. Fallback 2: `gemini-2.5-flash`

---

## 6. Data Models (`lib/types.ts`)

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
```

---

## 7. Environment Configuration

### 7.1 Required Environment Variables
- `GEMINI_API_KEY`: Required server-side secret key for Google Gemini API access.
- `APP_URL`: Required runtime URL for Cloud Run hosting environment and share links.

---

## 8. Dependencies Analysis

```json
{
  "dependencies": {
    "@google/genai": "^2.4.0",        // Official Google GenAI SDK for Gemini 3.6/3.5/2.5 models
    "@hookform/resolvers": "^5.2.1",  // React Hook Form validation schemas
    "autoprefixer": "^10.4.21",       // PostCSS vendor prefixer
    "class-variance-authority": "^0.7.1", // Tailwind CSS component variants
    "clsx": "^2.1.1",                 // Utility for conditional classnames
    "firebase": "^12.16.0",           // Firebase SDK for Cloud Firestore & Auth
    "jszip": "^3.10.1",               // Zip archiving for bulk asset exports
    "lucide-react": "^0.553.0",       // Comprehensive vector icon library
    "motion": "^12.23.24",            // Production animation engine for React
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
*End of Technical Specification Document*
