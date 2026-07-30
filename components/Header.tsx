'use client';

import React from 'react';
import Image from 'next/image';
import {
  Sparkles,
  Building2,
  CheckCircle2,
  Cpu,
  Archive,
  Smartphone,
  Keyboard,
  Sun,
  Moon,
  Share2,
  Users
} from 'lucide-react';
import { motion } from 'motion/react';

interface HeaderProps {
  onLoadPreset: (id: string) => void;
  isAiGenerating: boolean;
  lastSavedTime?: string | null;
  onOpenApiSettings?: () => void;
  onOpenBulkExport?: () => void;
  onOpenAndroidModal?: () => void;
  onOpenShortcutsModal?: () => void;
  onOpenDirectPublisher?: () => void;
  onOpenBrandAssets?: () => void;
  onOpenCollaborativeRoom?: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onLoadPreset,
  isAiGenerating,
  lastSavedTime,
  onOpenApiSettings,
  onOpenBulkExport,
  onOpenAndroidModal,
  onOpenShortcutsModal,
  onOpenDirectPublisher,
  onOpenBrandAssets,
  onOpenCollaborativeRoom,
  theme = 'dark',
  onToggleTheme,
}) => {
  return (
    <header className="w-full border-b border-slate-200/80 bg-white/80 px-4 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-30 backdrop-blur-xl text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 2 }}
          className="relative w-11 h-11 rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center p-1.5 border border-slate-200 shadow-sm"
        >
          <Image
            src="/logo.png"
            alt="VannieJay Logo"
            width={36}
            height={36}
            className="object-contain"
            priority
          />
        </motion.div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-heading text-lg font-bold tracking-tight text-slate-900">
              VannieJay Content Studio
            </h1>
            <span className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              Orbit UI
            </span>
            {lastSavedTime && (
              <span className="bg-emerald-50 text-emerald-700 text-[10px] font-medium px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Saved at {lastSavedTime}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 font-normal">
            Mission Control for real estate campaigns, captions, reels and publishing
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {onToggleTheme && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onToggleTheme}
            className="p-2 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 rounded-full border border-slate-200 transition-all cursor-pointer"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
          </motion.button>
        )}

        {onOpenBrandAssets && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenBrandAssets}
            className="text-xs bg-slate-900 text-white font-medium px-3.5 py-1.5 rounded-full border border-slate-800 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Configure Agency Logo, Palette, and Typography"
          >
            <Building2 className="w-3.5 h-3.5 text-indigo-300" />
            <span>Brand Assets</span>
          </motion.button>
        )}

        {onOpenDirectPublisher && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenDirectPublisher}
            className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-3.5 py-1.5 rounded-full border border-emerald-500 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Auto-publish captions and media directly to social media"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-100" />
            <span>Publish</span>
          </motion.button>
        )}

        {onOpenCollaborativeRoom && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenCollaborativeRoom}
            className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3.5 py-1.5 rounded-full border border-indigo-500 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Create live collaborative share room for team session"
          >
            <Users className="w-3.5 h-3.5 text-indigo-100" />
            <span>Team Room</span>
          </motion.button>
        )}

        {onOpenApiSettings && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenApiSettings}
            className="text-xs bg-white hover:bg-slate-50 text-slate-700 font-medium px-3.5 py-1.5 rounded-full border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Configure Gemini, OpenRouter, Groq, Ollama, Claude, or Custom API"
          >
            <Cpu className="w-3.5 h-3.5 text-indigo-500" />
            <span>AI Engine</span>
          </motion.button>
        )}

        {onOpenBulkExport && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenBulkExport}
            className="text-xs bg-white hover:bg-slate-50 text-slate-700 font-medium px-3.5 py-1.5 rounded-full border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Export multiple listings as a ZIP archive"
          >
            <Archive className="w-3.5 h-3.5 text-slate-500" />
            <span>Bulk ZIP</span>
          </motion.button>
        )}

        {onOpenAndroidModal && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenAndroidModal}
            className="text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Install PWA / Download Samsung A71 Test Package"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android APK</span>
          </motion.button>
        )}

        {onOpenShortcutsModal && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenShortcutsModal}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-full border border-slate-200 transition-all cursor-pointer"
            title="Keyboard Shortcuts (Ctrl+/ or Shift+?)"
          >
            <Keyboard className="w-3.5 h-3.5" />
          </motion.button>
        )}

        <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

        <span className="text-xs font-mono text-slate-500 hidden sm:inline">Samples:</span>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onLoadPreset('demo-duplex-01')}
          disabled={isAiGenerating}
          className="text-xs bg-white hover:bg-slate-50 text-slate-700 font-medium px-3 py-1.5 rounded-full border border-slate-200 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <Building2 className="w-3.5 h-3.5 text-indigo-500" />
          3-Bed Duplex
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onLoadPreset('demo-land-02')}
          disabled={isAiGenerating}
          className="text-xs bg-white hover:bg-slate-50 text-slate-700 font-medium px-3 py-1.5 rounded-full border border-slate-200 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          Land Plot
        </motion.button>
      </div>
    </header>
  );
};
