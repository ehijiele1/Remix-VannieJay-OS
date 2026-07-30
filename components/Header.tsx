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
  Users,
  Save,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';

interface HeaderProps {
  onLoadPreset: (id: string) => void;
  isAiGenerating: boolean;
  isSaving?: boolean;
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
  isSaving = false,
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
    <header className="w-full bg-slate-950/90 border-b border-slate-800/80 px-4 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-30 backdrop-blur-md text-slate-100 shadow-sm">
      {/* Brand Identity & Auto-Save Indicator */}
      <div className="flex items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 2 }}
          className="relative w-10 h-10 rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center p-1.5 border border-slate-800 shadow-inner"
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
            <h1 className="font-heading text-lg font-bold text-white tracking-tight">
              VannieJay Content Studio
            </h1>
            <span className="bg-slate-900/90 text-indigo-300 text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-slate-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              Linear Studio UI
            </span>

            {/* Visual Auto-Save Status Indicator next to Save Icon */}
            {isSaving ? (
              <span className="bg-amber-500/10 text-amber-400 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border border-amber-500/20 flex items-center gap-1.5 animate-pulse">
                <RefreshCw className="w-3 h-3 text-amber-400 animate-spin" />
                <span>Saving...</span>
              </span>
            ) : lastSavedTime ? (
              <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1.5 transition-all">
                <Save className="w-3 h-3 text-emerald-400" />
                <span>Changes saved</span>
                <span className="opacity-70 font-normal">({lastSavedTime})</span>
              </span>
            ) : null}
          </div>
          <p className="text-xs text-slate-400 font-normal">
            Automated Real Estate Media Suite • Captions, Pictures, Reels & eFliers
          </p>
        </div>
      </div>

      {/* Utility Toolbar & Quick Action Presets */}
      <div className="flex items-center gap-2 flex-wrap">
        {onToggleTheme && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggleTheme}
            className="p-2 text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 rounded-full border border-slate-800 transition-all cursor-pointer backdrop-blur-md"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </motion.button>
        )}

        {onOpenBrandAssets && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenBrandAssets}
            className="text-xs bg-slate-900/80 hover:bg-slate-800 text-indigo-300 font-medium px-3.5 py-1.5 rounded-full border border-indigo-500/30 transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-md hover:border-indigo-500/50"
            title="Configure Agency Logo, Palette, and Typography"
          >
            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Brand Assets</span>
          </motion.button>
        )}

        {onOpenDirectPublisher && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenDirectPublisher}
            className="text-xs bg-emerald-600/90 hover:bg-emerald-500 text-white font-medium px-3.5 py-1.5 rounded-full border border-emerald-500/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Auto-publish captions and media directly to social media"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-200" />
            <span>Direct Social Auto-Post</span>
          </motion.button>
        )}

        {onOpenCollaborativeRoom && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenCollaborativeRoom}
            className="text-xs bg-indigo-600/90 hover:bg-indigo-500 text-white font-medium px-3.5 py-1.5 rounded-full border border-indigo-500/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Create live collaborative share room for team session"
          >
            <Users className="w-3.5 h-3.5 text-indigo-200" />
            <span>Team Live Room</span>
          </motion.button>
        )}

        {onOpenApiSettings && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenApiSettings}
            className="text-xs bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-medium px-3.5 py-1.5 rounded-full border border-slate-800 transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-md hover:border-slate-700"
            title="Configure Gemini, OpenRouter, Groq, Ollama, Claude, or Custom API"
          >
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Engine</span>
          </motion.button>
        )}

        {onOpenBulkExport && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenBulkExport}
            className="text-xs bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-medium px-3.5 py-1.5 rounded-full border border-slate-800 transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-md hover:border-slate-700"
            title="Export multiple listings as a ZIP archive"
          >
            <Archive className="w-3.5 h-3.5 text-indigo-400" />
            <span>Bulk ZIP</span>
          </motion.button>
        )}

        {onOpenAndroidModal && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenAndroidModal}
            className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-950/50"
            title="Install PWA / Download Samsung A71 Test Package"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android APK</span>
          </motion.button>
        )}

        {onOpenShortcutsModal && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenShortcutsModal}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-full border border-slate-800 transition-all cursor-pointer"
            title="Keyboard Shortcuts (Ctrl+/ or Shift+?)"
          >
            <Keyboard className="w-3.5 h-3.5" />
          </motion.button>
        )}

        <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

        <span className="text-xs font-mono text-slate-500 hidden sm:inline">Samples:</span>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onLoadPreset('demo-duplex-01')}
          disabled={isAiGenerating}
          className="text-xs bg-slate-900/80 hover:bg-slate-800 text-slate-300 font-medium px-3 py-1.5 rounded-full border border-slate-800 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 hover:border-slate-700"
        >
          <Building2 className="w-3.5 h-3.5 text-indigo-400" />
          3-Bed Duplex
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onLoadPreset('demo-land-02')}
          disabled={isAiGenerating}
          className="text-xs bg-slate-900/80 hover:bg-slate-800 text-slate-300 font-medium px-3 py-1.5 rounded-full border border-slate-800 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 hover:border-slate-700"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Land Plot
        </motion.button>
      </div>
    </header>
  );
};
