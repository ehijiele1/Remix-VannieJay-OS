# VANNIEJAY CONTENT STUDIO — PROJECT ARCHITECTURE & TECHNICAL HANDOVER

> **Document Version:** 1.2.0  
> **Target Audience:** Engineering Team, Senior Software Architects, AI Platform Engineers  
> **Source Platform:** Google AI Studio Rebuild  
> **Status:** Handover Ready & Fully Audited  

---

## 1. Executive Application Overview

**VannieJay Content Studio** is an AI-powered property marketing operating system designed for real estate marketers, agencies, developers, and property brokers in Nigeria and emerging global real estate markets.

Unlike generic social media wrappers or isolated AI text generators, VannieJay operates around a unified domain concept:
> *A property enters the system (via manual input, CSV bulk imports, image uploads, or eFlier PDF/image analysis) and is transformed into a complete, multi-channel marketing campaign.*

### Core Value Proposition & Capabilities
1. **Property Intelligence Engine**: Multi-modal document and eFlier extraction powered by Gemini Vision AI to convert flyer images into structured property data (Price, Location, Title, Item Code, Bedrooms, Developer Credit). Includes single property editing and a dedicated **Bulk Property Portfolio Editor** with inline grid editing, search filtering, and CSV import/export.
2. **AI Marketing Studio**: Automated generation of localized social media captions (LinkedIn, Instagram, Facebook, WhatsApp Status), targeted hashtag bundles, and SEO headlines tuned to specific real estate messaging tones (*Luxury & Aspirational*, *Urgent Flash Sale*, *Investor Yield*, *Family Sanctuary*).
3. **Brand Studio & Canvas Overlay**: Automated watermark placement, brand logos, custom price tags, QR code generation, banner overlays (`JUST LISTED`, `DISTRESS SALE`, `UNDER OFFER`), aspect-ratio rendering (1:1, 4:5, 9:16, 16:9), and an interactive **Draggable & Reorderable Photo Gallery**.
4. **Reel Studio & Motion Engine**: Storyboard generation and HTML5 Canvas video composition with pan-and-zoom (Ken Burns effect), scene transitions, voiceover cue timing, audio track merging, and real-time MP4/WebM exports.
5. **Publishing & CRM Workflows**: Multi-platform export bundles (ZIP via JSZip), automated social media direct sharing, content calendar scheduling, lead management tracker pipeline, and HubSpot CRM synchronization.
6. **Real-Time Data Persistence & Cloud Sync**: Hybrid client-side IndexedDB storage (`idbStore.ts`), local state persistence, Firestore cloud synchronization (`data-service.ts`), and a visual **Real-Time Auto-Save Status Indicator** in the header.

---

## 2. Framework, Dependencies & Environment Setup

### 2.1 Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) | `^15.4.9` | Hybrid SSR/SSG & App Router architecture |
| **UI Core & React** | React / React DOM | `^19.2.1` | Client state management & component tree |
| **Styling & CSS** | Tailwind CSS v4 / PostCSS | `^4.1.11` | Utility-first styling with `@tailwindcss/postcss` |
| **Animations** | Motion (`motion/react`) | `^12.23.24` | Layout transitions, modals, & toast animations |
| **Icons** | Lucide React | `^0.553.0` | Comprehensive UI iconography |
| **Data Visualization** | Recharts | `^3.10.0` | Analytics dashboards & conversion charts |
| **AI SDK** | `@google/genai` | `^2.4.0` | Server-side Gemini 3.6 / 3.5 / 2.5 Flash integration |
| **Database & Auth** | Firebase JS SDK | `^12.16.0` | Cloud Firestore real-time storage & Firebase Auth |
| **Export Utilities** | JSZip | `^3.10.1` | Client-side ZIP package generation |

### 2.2 Environment Variables

```env
# Server-side Gemini API secret key (never expose to client-side bundles)
GEMINI_API_KEY="AIzaSy..."

# Public cloud runtime host URL for callbacks, OAuth, & asset references
APP_URL="https://ais-dev-6fy4esze2jx3euinbq23ev-232936855861.europe-west2.run.app"
```

---

## 3. Repository Folder Structure

```
├── .env.example                       # Declared environment variables
├── firebase-applet-config.json        # Auto-provisioned Firebase project configuration
├── firestore.rules                    # Firestore security rules
├── metadata.json                      # AI Studio platform capabilities & permissions
├── next.config.ts                     # Next.js build & image domain settings
├── package.json                       # Project manifests & dependencies
├── postcss.config.mjs                 # PostCSS & Tailwind v4 plugin configuration
├── tsconfig.json                      # Strict TypeScript compilation config
├── app/
│   ├── layout.tsx                     # Root App Layout with ThemeProvider & fonts
│   ├── page.tsx                       # Main Studio Shell & state orchestrator
│   ├── globals.css                    # Tailwind v4 import directives
│   └── api/
│       └── gemini/
│           ├── extract/
│           │   └── route.ts           # Vision eFlier OCR & data extraction endpoint
│           └── generate/
│               └── route.ts           # Multi-platform caption & storyboard generator
├── components/                        # UI Modules & Interactive Dialogs
│   ├── Header.tsx                     # Top navigation, auto-save status indicator & global actions
│   ├── Sidebar.tsx                    # Main navigation tab switcher
│   ├── ModulePropertyInput.tsx        # Property input, bulk mode (CSV import/export) & eFlier upload
│   ├── ModulePictureGenerator.tsx     # Canvas overlay editor & draggable reorderable photo gallery
│   ├── ModuleVideoGenerator.tsx       # Storyboard builder & HTML canvas video renderer
│   ├── ModuleCaptionSuite.tsx         # Platform captions, 1-click copy & tone comparison engine
│   ├── ModuleContentCalendar.tsx      # Social content queue & post planner
│   ├── ModuleAnalytics.tsx            # Campaign reach, engagement & lead metrics
│   ├── LeadTrackerModule.tsx          # Real estate CRM lead status pipeline
│   ├── AiMarketingDirectorBar.tsx     # Floating proactive AI suggestion engine
│   ├── ApiSettingsModal.tsx           # API key & smart model rotation config
│   ├── BrandAssetsModal.tsx           # Logo upload, colors & watermark configuration
│   ├── BrandTemplatesModal.tsx        # Preset canvas style templates
│   ├── BulkExportModal.tsx            # Multi-asset ZIP package exporter
│   ├── CollaborativeShareRoomModal.tsx # Shareable campaign URL & team access
│   ├── HubSpotSyncModal.tsx           # HubSpot CRM lead export modal
│   ├── KeyboardShortcutsModal.tsx     # Quick keyboard command reference
│   ├── MobileQuickShareDock.tsx       # Fixed mobile share toolbar
│   ├── SocialDirectPublisherModal.tsx # Web Share API & direct platform launcher
│   └── AndroidApkModal.tsx            # Mobile app PWA/APK download prompt
├── lib/                               # Business Logic, Services & Utilities
│   ├── ai-service.ts                  # AI prompt definitions & fallback generators
│   ├── audit.ts                       # Quality score & field completeness auditor
│   ├── brand-service.ts               # Brand assets persistence & presets
│   ├── canvasText.ts                  # HTML Canvas text wrapping & rendering logic
│   ├── data-service.ts                # Firestore & localStorage sync abstraction
│   ├── firebase.ts                    # Firebase app, auth, & firestore initializers
│   ├── idbStore.ts                    # Client-side IndexedDB asset storage
│   ├── logoUtils.ts                   # Image loading & canvas watermark utilities
│   ├── pictureRenderer.ts             # 2D Canvas brand overlay compiler
│   ├── theme-context.tsx              # Dark/Light theme state provider
│   ├── types.ts                       # TypeScript interfaces & domain types
│   ├── utils.ts                       # Classnames merge utility (`clsx` + `tailwind-merge`)
│   ├── vault-service.ts               # eFlier vault & campaign versioning storage
│   └── videoRenderer.ts               # Web MediaRecorder video exporter
├── public/                            # Static assets (logos, manifest)
└── scripts/                           # Helper build & asset generation scripts
```

---

## 4. Component Taxonomy & Map

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                       App Shell                                        │
│                                      (app/page.tsx)                                    │
└──────────┬──────────────────────────────────────────────────────────────────┬──────────┘
           │                                                                  │
┌──────────▼──────────┐                                            ┌──────────▼──────────┐
│      Header         │                                            │       Sidebar       │
│ (Nav & Auto-Save)   │                                            │  (Tab Switcher)     │
└─────────────────────┘                                            └─────────────────────┘
           │
           ├──────────────────────────────────────────────────────────────────────────────┐
           │                             Active Module View                               │
           │                                                                              │
           ├──► [Tab: Input]     ──► ModulePropertyInput.tsx                              │
           │                          ├── eFlier Upload / Gemini OCR                      │
           │                          ├── Single Property Edit Mode                       │
           │                          └── Bulk Property Edit (CSV Import/Export/Search)   │
           │                                                                              │
           ├──► [Tab: Pictures]  ──► ModulePictureGenerator.tsx                           │
           │                          ├── Draggable Reorderable Photo Gallery             │
           │                          ├── Canvas Brand Overlay Config                     │
           │                          └── Banner Badges & QR Code Generator               │
           │                                                                              │
           ├──► [Tab: Videos]    ──► ModuleVideoGenerator.tsx                             │
           │                          ├── Storyboard Scene Editor                         │
           │                          ├── Motion Direction & Transitions                  │
           │                          └── Canvas Video Player & Renderer                  │
           │                                                                              │
           ├──► [Tab: Captions]  ──► ModuleCaptionSuite.tsx                             │
           │                          ├── Platform Caption Cards (1-Click Copy)           │
           │                          ├── Tone Comparison (Investor, Urgent, Luxury, etc.)│
           │                          └── Hashtag Bundle Copy                             │
           │                                                                              │
           ├──► [Tab: Calendar]  ──► ModuleContentCalendar.tsx                            │
           │                          └── Scheduled Post Planner                          │
           │                                                                              │
           └──► [Tab: Analytics] ──► ModuleAnalytics.tsx & LeadTrackerModule.tsx           │
                                      └── Campaign Metrics & Lead Conversion Pipeline     │
```

---

## 5. End-to-End Data Flow Architecture

### 5.1 eFlier AI Extraction Data Flow

```
[User Uploads Flyer/Image]
         │
         ▼
[ModulePropertyInput.tsx] ──(Read File as Base64)──► [lib/ai-service.ts: extractFlierWithAI]
                                                                    │
                                                                    ▼
                                                    POST /api/gemini/extract
                                                                    │
                                                        ┌───────────┴───────────┐
                                                        │ Validate GEMINI_API_KEY│
                                                        └───────────┬───────────┘
                                                                    │
                                                        [Model Rotation Loop]
                                            ('gemini-3.6-flash' -> 'gemini-3.5-flash' -> 'gemini-2.5-flash')
                                                                    │
                                                                    ▼
                                                       [Gemini Vision API Call]
                                                                    │
                                                         (JSON System Prompt)
                                                                    │
                                                                    ▼
                                                      [Parsed Property Data]
                                                                    │
         ┌──────────────────────────────────────────────────────────┴──────────────────────────┐
         ▼                                                                                     ▼
[Update Local State: PropertyListing]                                            [Firestore Cloud Sync]
         │                                                                                     │
         ▼                                                                                     ▼
[Render Form & Trigger Auto-Save Status]                                         [doc(db, 'campaigns', id)]
```

### 5.2 Content Generation & Asset Rendering Flow

```
[User Clicks "Generate Marketing Campaign"]
                     │
                     ▼
        POST /api/gemini/generate ──► [System Prompt B + Property Context]
                     │
                     ▼
         [Returns Parsed JSON]
   ├── Platform Captions (LinkedIn, IG, FB, WhatsApp)
   ├── Hashtags Array
   ├── Picture Overlay Headline & Price Line
   └── Video Storyboard Scenes
                     │
         ┌───────────┴─────────────────────────────┐
         ▼                                         ▼
[ModuleCaptionSuite]                    [ModulePictureGenerator]
 (1-Click Clipboard Copy)                (HTML5 Canvas Rendering)
                                                   │
                                                   ▼
                                         [pictureRenderer.ts]
                                      ├── Draw Background Photo
                                      ├── Apply Banner Overlay Badge
                                      ├── Draw Agency Logo & Watermark
                                      └── Render Text Bar & QR Code
```

---

## 6. Detailed API Documentation

### 6.1 POST `/api/gemini/extract`

**Description**: Analyzes uploaded eFlier images using Gemini Vision AI and extracts structured property parameters.

* **Request Body**:
  ```json
  {
    "base64Image": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "fileName": "property_flyer.png"
  }
  ```

* **Response Body (`200 OK`)**:
  ```json
  {
    "price": "₦55,000,000",
    "location": "Lekki Phase 1, Lagos State",
    "propertyType": "Duplex",
    "bedrooms": "4 Bedrooms Detached Duplex + BQ",
    "itemCode": "VJ-LK-809",
    "headline": "Luxury 4-Bedroom Detached Duplex in Prime Lekki Sector",
    "extractionNote": "Successfully extracted listing parameters from uploaded eFlier."
  }
  ```

### 6.2 POST `/api/gemini/generate`

**Description**: Accepts a structured property listing object and generates localized platform captions, hashtags, text overlays, and video storyboard timing.

* **Request Body**:
  ```json
  {
    "listing": {
      "id": "demo-duplex-01",
      "title": "3-Bedroom Duplex — Ogun State Corridor",
      "description": "Ultra-modern 3-bedroom fully detached duplex...",
      "price": "₦45,000,000",
      "location": "Awoyaya Axis, Lagos",
      "propertyType": "Duplex",
      "bedrooms": "3 Bedrooms Detached",
      "itemCode": "MEDORF-LK-014",
      "headline": "Contemporary 3-Bed Duplex in Prime Estate",
      "businessName": "VannieJay Business Services",
      "developerCredit": "Pertinence Group",
      "tone": "Premium & Aspirational",
      "targetPlatform": "All Platforms",
      "showPrice": true,
      "photos": ["https://images.unsplash.com/..."]
    }
  }
  ```

* **Response Body (`200 OK`)**:
  ```json
  {
    "captions": {
      "linkedin": "🔥 Exceptional Investment Opportunity: Contemporary 3-Bed Duplex...",
      "instagram": "✨ Contemporary 3-Bed Duplex in Prime Estate! (₦45,000,000) 🏡...",
      "facebook": "Looking for your next premium property in Lagos?...",
      "whatsappStatus": "🏡 Contemporary 3-Bed Duplex\n📍 Awoyaya Axis\n💰 ₦45,000,000\n📲 DM for details!"
    },
    "hashtags": [
      "#NigerianRealEstate",
      "#LagosRealEstate",
      "#DuplexForSale",
      "#PropertyInvestment"
    ],
    "pictureOverlayText": {
      "headline": "Contemporary 3-Bed Duplex in Prime Estate",
      "priceLine": "₦45,000,000",
      "creditLine": "Marketed by VannieJay for Pertinence Group"
    },
    "videoStoryboard": {
      "scenes": [
        {
          "sceneNumber": 1,
          "imageIndex": 0,
          "durationSeconds": 4,
          "panDirection": "zoom-in",
          "overlayText": "Contemporary 3-Bed Duplex in Prime",
          "voiceoverNote": "Confident and inviting tone establishing property presence."
        }
      ],
      "musicMoodSuggestion": "Modern Inspirational Piano with subtle Afrobeat rhythms"
    }
  }
  ```

---

## 7. Data Models & Database Schema

### 7.1 Firestore Collections

```
/campaigns/{campaignId}
├── id: string (PK)
├── title: string
├── description: string
├── price: string | null
├── location: string | null
├── propertyType: 'Land' | 'Building' | 'Duplex' | 'Apartment' | 'Commercial'
├── bedrooms: string | null
├── itemCode: string | null
├── headline: string
├── businessName: string
├── developerCredit: string
├── tone: 'Premium & Aspirational' | 'Urgent Flash Sale' | 'Investor Focused' | 'Family Sanctuary'
├── targetPlatform: 'LinkedIn' | 'Facebook' | 'Instagram' | 'WhatsApp Status' | 'All Platforms'
├── showPrice: boolean
├── photos: string[] (URLs / Base64)
├── extractionNote?: string | null
└── updatedAt: timestamp

/vault/{vaultItemId}
├── id: string (PK)
├── itemCode: string | null
├── headline: string
├── price: string | null
├── location: string | null
├── propertyType: string
├── bedrooms: string | null
├── developerCredit: string
├── description: string
├── photos: string[]
├── lastTone: string
├── processedAt: string (ISO)
├── captions: PlatformCaptions
├── hashtags: string[]
└── storyboardScenes: StoryboardScene[]

/leads/{leadId}
├── id: string (PK)
├── campaignId?: string
├── listingTitle: string
├── itemCode?: string | null
├── clientName: string
├── clientPhone: string
├── clientEmail?: string
├── sourcePlatform: string
├── status: 'Inquiry' | 'Viewing' | 'Negotiation' | 'Closed' | 'Lost'
├── estimatedValue?: string
├── notes?: string
└── createdAt: string (ISO)
```

---

## 8. Codebase Handover & Categorization Matrix

| File / Component | Category | Current Role | Recommendation for Handover |
| :--- | :--- | :--- | :--- |
| `lib/ai-service.ts` | **KEEP** | System prompts & fallback content logic | Retain as core business domain service |
| `lib/brand-service.ts` | **KEEP** | Brand assets & template management | Keep & expand with multi-tenant workspace support |
| `lib/canvasText.ts` | **KEEP** | Canvas text wrapping & layout algorithms | Keep intact for 2D canvas generation |
| `lib/pictureRenderer.ts` | **KEEP** | Pure 2D canvas photo overlay compiler | Excellent math logic, maintain as service worker module |
| `lib/data-service.ts` | **MAINTAIN** | Direct local storage + Firestore caller | Abstract into clean Repository Pattern with SWR/React Query |
| `lib/firebase.ts` | **MAINTAIN** | Client Firebase initialization | Modularize into Auth provider & Firestore context |
| `app/page.tsx` | **MAINTAIN** | Workspace state orchestrator | Features debounced auto-save & full module state |
| `components/ModulePropertyInput.tsx` | **ENHANCED** | Property input, eFlier OCR & Bulk Editor | Features single mode + bulk table editor with CSV import/export |
| `components/ModulePictureGenerator.tsx` | **ENHANCED** | Photo canvas editor | Features draggable photo gallery reordering & aspect-ratio controls |
| `components/ModuleCaptionSuite.tsx` | **ENHANCED** | Social platform caption cards | Features 1-click clipboard copy & side-by-side tone comparison |
| `components/ModuleVideoGenerator.tsx` | **ENHANCED** | Video storyboard builder | Features HTML5 canvas reel recorder with Ken Burns motion |

---

## 9. Security, Authentication & Production Baseline

### 9.1 Security Architecture Guidelines

1. **Server-Side API Key Isolation**:
   - The `GEMINI_API_KEY` is strictly accessed in server-side API routes (`/api/gemini/*`).
   - No client-side code direct access allowed.

2. **Firestore Security Rules**:
   - Secure rules (`firestore.rules`) deployed with authenticated access constraints.
   - User sandbox scoping (`/users/{userId}/campaigns/{campaignId}`).

3. **Input Validation & Sanitization**:
   - Base64 payload validation for eFlier image uploads.
   - Text field sanitization to prevent XSS in HTML Canvas renders.

---

## 10. Key Addendum Features Implemented

1. **Bulk Property Portfolio Editor & CSV Tooling**:
   - Dynamic mode switcher in `ModulePropertyInput.tsx` supporting single property input alongside a multi-listing table with inline row editing, search query filtering, and CSV import/export.

2. **Draggable & Reorderable Photo Gallery**:
   - Visual drag-and-drop thumbnail reordering controls (Move Left, Move Right, Set Primary Cover) in `ModulePictureGenerator.tsx` for property photo sets.

3. **Real-Time Auto-Save Status Indicator**:
   - Real-time status badge in `Header.tsx` displaying `Saving...` with animated spinner during state sync and `Changes saved` with exact timestamp upon completion.

4. **ModuleCaptionSuite — 1-Click Clipboard Copy**:
   - Individual platform cards include dedicated "Copy Caption" buttons with animated success feedback.

5. **Security Ground-Up Architecture**:
   - Firebase rules configuration (`firestore.rules`) and server-proxied API keys.

---

## 11. Refactor Milestones & Roadmap

```
Milestone 1: State Management & Repository Layer
  ├─ Decompose app/page.tsx into CampaignContext & UIContext
  └─ Implement React Query / SWR for Firestore data fetching

Milestone 2: Multi-Tenant Workspace & Auth Integration
  ├─ Connect Firebase Auth with email/password & Google SSO
  └─ Scope Firestore document paths under /workspaces/{workspaceId}

Milestone 3: UI/UX Orbit Design System Overhaul
  ├─ Replace ad-hoc modals with standardized Shadcn/Radix primitives
  └─ Build responsive canvas workspace view with collapsible drawers

Milestone 4: Enterprise Integrations & Production Readiness
  ├─ OAuth 2.0 integration for HubSpot CRM lead sync
  └─ Webhook receivers for direct social media publishing APIs
```

---
*End of Technical Architecture Documentation*
