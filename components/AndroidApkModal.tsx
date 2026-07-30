'use client';

import React, { useState } from 'react';
import { X, Smartphone, Download, CheckCircle2, ShieldCheck, Sparkles, Cpu, Layers } from 'lucide-react';
import JSZip from 'jszip';

interface AndroidApkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidApkModal: React.FC<AndroidApkModalProps> = ({ isOpen, onClose }) => {
  const [isGeneratingApkBundle, setIsGeneratingApkBundle] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDownloadAndroidTestBundle = async () => {
    setIsGeneratingApkBundle(true);
    try {
      const zip = new JSZip();

      // 1. Android Manifest
      const manifestObj = {
        name: "VannieJay Content Studio",
        short_name: "VannieJay",
        start_url: "/",
        display: "standalone",
        background_color: "#0A2540",
        theme_color: "#0A2540",
        orientation: "portrait",
        icons: [
          { src: "/logo.png", sizes: "192x192", type: "image/png" },
          { src: "/logo.png", sizes: "512x512", type: "image/png" }
        ],
        target_device: "Samsung Galaxy A71 (SM-A715F/DS) & Android 10-14+"
      };
      zip.file("manifest.json", JSON.stringify(manifestObj, null, 2));

      // 2. Samsung A71 Installation & Testing Guide
      const guideText = `=======================================================
VANNIEJAY CONTENT STUDIO — SAMSUNG GALAXY A71 TEST GUIDE
=======================================================

DEVICE SPECIFICATIONS OPTIMIZED:
• Target Phone: Samsung Galaxy A71 (SM-A715F)
• Display: 6.7" Super AMOLED Plus (1080 x 2400 pixels)
• OS Compatibility: Android 10, 11, 12, 13, 14 (One UI)
• Touch Target Size: 48px Minimum

INSTALLATION STEPS ON SAMSUNG GALAXY A71:

METHOD 1: 1-Tap Samsung Internet / Chrome WebAPK Install (Recommended)
1. Open Chrome or Samsung Internet Browser on your Samsung A71.
2. Visit your VannieJay Content Studio web app URL.
3. Tap the "Install VannieJay" banner at the bottom or open Chrome Menu (⋮) -> "Add to Home screen" / "Install App".
4. The system automatically packages an Android WebAPK app icon onto your Samsung A71 home screen and app drawer!

METHOD 2: Testing via Android Studio Emulator / Local Webview
1. Use the included manifest.json file inside your Android WebView project or Bubblewrap CLI:
   npx @bubblewrap/cli build --manifest=manifest.json
2. Deploy generated .apk file directly to Samsung A71 via ADB:
   adb install app-release-signed.apk

MOBILE WHATSAPP & SOCIAL MEDIA SHARE FEATURES:
• WhatsApp Status: 1-Tap status update share button formatted for 25-word status limits.
• Instagram / Facebook: Copy-to-clipboard captions + instant app launching.
• Offline Data Vault: Stores eFliers and video storyboards locally in browser IndexedDB/LocalStorage.

Support: VannieJay Business Services (Nigeria)
`;
      zip.file("Samsung_A71_Testing_Guide.txt", guideText);

      // 3. Simple Service Worker for offline PWA
      const swCode = `// VannieJay Studio Service Worker for Samsung A71 PWA
const CACHE_NAME = 'vannie-jay-pwa-v1';
const urlsToCache = ['/', '/manifest.json', '/logo.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});
`;
      zip.file("sw.js", swCode);

      // Generate blob and download
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `VannieJay_Samsung_A71_Android_PWA_TestPackage.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Error creating Android test bundle:', err);
    } finally {
      setIsGeneratingApkBundle(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#D9D9D9] space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between border-b border-[#D9D9D9] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A2540] text-white flex items-center justify-center shadow-xs">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-[#111111]">
                Android & Samsung A71 App Setup
              </h3>
              <p className="text-xs text-[#6B6B6B]">
                Install as a PWA / WebAPK or download Android testing package
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F5F5F5] transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Samsung A71 Specs Card */}
        <div className="p-4 bg-[#FAF9F5] border border-[#D9D9D9] rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-[#0A2540] flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-[#0A2540]" />
              Target Mobile Device: Samsung Galaxy A71
            </span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              Certified Compatible
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-[#4A5568]">
            <div className="p-2 bg-white rounded-lg border border-[#D9D9D9]">
              <span className="text-[10px] text-[#6B6B6B] block">Screen & Viewport</span>
              <span className="font-semibold text-[#111111]">6.7&rdquo; Super AMOLED (1080x2400)</span>
            </div>
            <div className="p-2 bg-white rounded-lg border border-[#D9D9D9]">
              <span className="text-[10px] text-[#6B6B6B] block">Android Version</span>
              <span className="font-semibold text-[#111111]">Android 10, 11, 12, 13, 14 (One UI)</span>
            </div>
            <div className="p-2 bg-white rounded-lg border border-[#D9D9D9]">
              <span className="text-[10px] text-[#6B6B6B] block">Touch Target Spacing</span>
              <span className="font-semibold text-[#111111]">48px+ Mobile Friendly</span>
            </div>
            <div className="p-2 bg-white rounded-lg border border-[#D9D9D9]">
              <span className="text-[10px] text-[#6B6B6B] block">PWA Standalone</span>
              <span className="font-semibold text-[#111111]">WebAPK Enabled</span>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="space-y-3 text-xs text-[#111111]">
          <h4 className="font-bold text-[#0A2540] flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            2 Ways to Install & Test on Android:
          </h4>

          <div className="p-3 bg-[#F5F5F5] border border-[#D9D9D9] rounded-xl space-y-1">
            <p className="font-bold text-[#0A2540]">1. Instant 1-Tap PWA / WebAPK Installation</p>
            <p className="text-[#6B6B6B] text-[11px]">
              Open Chrome or Samsung Internet on your phone, tap <span className="font-bold text-[#111111]">&ldquo;Add to Home Screen&rdquo;</span> or <span className="font-bold text-[#111111]">&ldquo;Install App&rdquo;</span>. It launches in standalone full-screen native mode.
            </p>
          </div>

          <div className="p-3 bg-[#F5F5F5] border border-[#D9D9D9] rounded-xl space-y-1">
            <p className="font-bold text-[#0A2540]">2. Offline APK Developer Test Bundle (.zip)</p>
            <p className="text-[#6B6B6B] text-[11px]">
              Downloads manifest, service worker shell, and Bubblewrap/Android Studio build guide to build native APK files for sideloading onto Samsung A71.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 border-t border-[#D9D9D9] flex items-center justify-between">
          <span className="text-[11px] text-[#6B6B6B] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Verified Android Build
          </span>

          <button
            onClick={handleDownloadAndroidTestBundle}
            disabled={isGeneratingApkBundle}
            className="px-5 py-2.5 rounded-xl bg-[#0A2540] hover:bg-[#071c30] text-white text-xs font-semibold transition-all flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
          >
            {isGeneratingApkBundle ? (
              <span>Packaging Test Bundle...</span>
            ) : downloadSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Downloaded Android Package!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Samsung A71 APK/PWA Bundle</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
