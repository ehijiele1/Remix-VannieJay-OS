# VannieJay Content Studio

> **AI-Powered Real Estate Marketing Operating System & Media Automation Suite**

VannieJay Content Studio transforms property listings, eFliers, descriptions, and images into complete, multi-channel marketing campaigns — including AI captions, branded promotional photos, vertical video reels, content calendars, and CRM lead tracking pipelines.

---

## 🌟 Key Features

* 📄 **eFlier AI Vision OCR Extraction**: Drag & drop property promotional fliers (PNG, JPEG, WebP) and automatically extract property parameters (Price, Location, Title, Item Code, Bedrooms, Developer Credit) via Google Gemini Vision AI.
* 📊 **Bulk Property Portfolio Editor**: Switch between Single Property mode and a Bulk Property Table Editor with inline field editing, search filtering, multi-select rows, and CSV import/export.
* ✍️ **Multi-Platform Caption Suite & Tone Comparison**: Generate localized social media captions (LinkedIn, Instagram, Facebook, WhatsApp Status) with 1-click clipboard copy buttons and real-time side-by-side comparison across 4 psychological tones.
* 🎨 **Branded Canvas Picture Studio & Draggable Gallery**: Render high-resolution watermarked property photos with custom text bars, logos, price badges, QR code tour overlays, and an interactive draggable photo gallery with cover selection.
* 🎬 **Animated Video Reel Studio**: Render 9:16 vertical motion video reels with Ken Burns pan & zoom effects, custom storyboard scene timing, audio track playback, and WebM/MP4 export.
* 💾 **Real-Time Auto-Save & Cloud Persistence**: Debounced auto-saving with a real-time status indicator in the header, combined with IndexedDB for high-capacity asset storage and Firebase Firestore synchronization.
* 📅 **Content Calendar & Direct Publisher**: Schedule social media posts and launch Web Share API or native mobile app deep links for instant sharing.
* 📦 **Bulk Export & CRM Sync**: One-click ZIP archive generation for all marketing assets, plus HubSpot CRM lead export capabilities.

---

## 🛠️ Technology Stack

* **Framework**: Next.js 15 (App Router)
* **Language**: TypeScript
* **Styling**: Tailwind CSS v4 & PostCSS
* **Animations**: Motion (`motion/react`)
* **AI Engine**: Google GenAI SDK (`@google/genai`) with Gemini 3.6 / 3.5 / 2.5 Flash model rotation
* **Database & Auth**: Firebase JS SDK (Firestore & Auth) + HTML5 IndexedDB (`idbStore.ts`)
* **Icons & Charts**: Lucide React & Recharts
* **Export Utilities**: JSZip & HTML5 Canvas 2D API / MediaRecorder API

---

## 🚀 Getting Started

### Prerequisites

* **Node.js**: v18.0.0 or higher
* **npm** or **bun** / **yarn**

### 1. Installation

Clone the repository and install dependencies:

```bash
npm install
```

### 2. Environment Setup

Create a `.env.local` file at the root of the project (refer to `.env.example`):

```env
# Server-side Gemini API secret key
GEMINI_API_KEY="your_gemini_api_key_here"

# Application runtime URL
APP_URL="http://localhost:3000"
```

### 3. Run Development Server

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🏗️ Project Architecture

```
├── app/
│   ├── api/
│   │   └── gemini/
│   │       ├── extract/route.ts       # Vision eFlier OCR endpoint
│   │       └── generate/route.ts      # Caption & storyboard generator
│   ├── layout.tsx                     # Root App Layout
│   └── page.tsx                       # Main Studio Shell & State Orchestrator
├── components/                        # Modular UI Components & Dialogs
│   ├── Header.tsx                     # Top Nav & Auto-Save Indicator
│   ├── Sidebar.tsx                    # Main Navigation Tabs
│   ├── ModulePropertyInput.tsx        # Property Input & Bulk Editor
│   ├── ModulePictureGenerator.tsx     # Canvas Picture Studio & Draggable Gallery
│   ├── ModuleVideoGenerator.tsx       # Video Reel Generator
│   ├── ModuleCaptionSuite.tsx         # Social Captions & Tone Comparison
│   ├── ModuleContentCalendar.tsx      # Social Content Scheduler
│   └── ModuleAnalytics.tsx            # Campaign Analytics & CRM Pipeline
├── lib/                               # Business Logic & Utility Services
│   ├── ai-service.ts                  # Gemini Prompts & Fallback Generators
│   ├── pictureRenderer.ts             # 2D Canvas Overlay Renderer
│   ├── videoRenderer.ts               # Video Motion Reel Exporter
│   ├── idbStore.ts                    # IndexedDB Storage Wrapper
│   └── data-service.ts                # Firestore Sync Abstraction
```

---

## 📄 Documentation

For full architectural details and technical specifications:
* [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md): Complete architecture, component map, and data flows.
* [VANNIEJAY_CURRENT_TECHNICAL_SPECIFICATION.md](./VANNIEJAY_CURRENT_TECHNICAL_SPECIFICATION.md): Deep-dive technical specifications, data schemas, and audit findings.

---

## 🔒 Security Note

* API keys (`GEMINI_API_KEY`) are kept strictly server-side in Next.js Route Handlers (`app/api/gemini/*`). They are never exposed to browser bundles.
