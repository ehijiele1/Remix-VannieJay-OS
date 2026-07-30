'use client';

import React, { useState } from 'react';
import { Sparkles, ArrowRight, Zap, CheckCircle2, Bot, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PropertyListing } from '@/lib/types';

interface AiMarketingDirectorBarProps {
  listing: PropertyListing;
  onUpdateListing: (updates: Partial<PropertyListing>) => void;
  onNavigateTab: (tab: 'input' | 'pictures' | 'video' | 'captions' | 'analytics' | 'calendar') => void;
  onOpenPublisher: () => void;
  onGenerateContent: () => void;
  isAiGenerating: boolean;
}

export const AiMarketingDirectorBar: React.FC<AiMarketingDirectorBarProps> = ({
  listing,
  onUpdateListing,
  onNavigateTab,
  onOpenPublisher,
  onGenerateContent,
  isAiGenerating
}) => {
  const [dismissed, setDismissed] = useState<string[]>([]);

  // Compute dynamic suggestions based on real-time campaign state
  const suggestions: {
    id: string;
    tag: string;
    title: string;
    description: string;
    actionLabel: string;
    onAction: () => void;
    iconColor: string;
  }[] = [];

  // Suggestion 1: Item code missing
  if (!listing.itemCode && !dismissed.includes('itemCode')) {
    suggestions.push({
      id: 'itemCode',
      tag: 'CRM Tracking',
      title: 'Property Reference Code Missing',
      description: 'Assign a unique item code (e.g. VJ-LEKKI-01) for automated lead attribution.',
      actionLabel: 'Generate Item Code',
      onAction: () => {
        const randomCode = `VJ-${(listing.location || 'PROP').slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
        onUpdateListing({ itemCode: randomCode });
      },
      iconColor: 'text-purple-400'
    });
  }

  // Suggestion 2: Price hidden
  if (!listing.showPrice && !dismissed.includes('showPrice')) {
    suggestions.push({
      id: 'showPrice',
      tag: 'Lead Conversion',
      title: 'Price Display Disabled',
      description: 'Listings with visible price badges convert ~38% faster on WhatsApp & Instagram.',
      actionLabel: 'Enable Price Badge',
      onAction: () => {
        onUpdateListing({ showPrice: true });
      },
      iconColor: 'text-amber-400'
    });
  }

  // Suggestion 3: Tone comparison or content generation
  if (!dismissed.includes('toneCompare')) {
    suggestions.push({
      id: 'toneCompare',
      tag: 'AI Strategy',
      title: 'Compare Copy Tones Side-by-Side',
      description: 'Test Luxury vs Urgent vs Investor messaging angles before publishing.',
      actionLabel: 'Open Tone Comparison',
      onAction: () => {
        onNavigateTab('captions');
      },
      iconColor: 'text-indigo-400'
    });
  }

  // Suggestion 4: Reel Video Creation
  if (!dismissed.includes('reelStudio')) {
    suggestions.push({
      id: 'reelStudio',
      tag: 'Media Production',
      title: 'Ken Burns Video Reel Storyboard',
      description: 'Render animated 9:16 vertical video reel with pan-and-zoom motion effects.',
      actionLabel: 'Render Video Reel',
      onAction: () => {
        onNavigateTab('video');
      },
      iconColor: 'text-emerald-400'
    });
  }

  if (suggestions.length === 0) return null;

  const activeSuggestion = suggestions[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mb-6 rounded-[24px] border border-slate-200 bg-white/90 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.05)] text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-xl"
      >
        {/* Left: AI Assistant Icon + Recommendation Context */}
        <div className="flex items-start md:items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0 shadow-sm">
            <Bot className="w-5 h-5 text-indigo-500" />
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                <Sparkles className={`w-3 h-3 ${activeSuggestion.iconColor}`} />
                <span>AI Marketing Director</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                • {activeSuggestion.tag}
              </span>
            </div>
            <h4 className="text-xs font-bold text-slate-900 tracking-tight">
              {activeSuggestion.title}
            </h4>
            <p className="text-[11px] text-slate-600 leading-snug">
              {activeSuggestion.description}
            </p>
          </div>
        </div>

        {/* Right: One-Click Action Buttons */}
        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <button
            onClick={() => setDismissed((prev) => [...prev, activeSuggestion.id])}
            className="text-[11px] font-medium text-slate-500 hover:text-slate-800 px-3 py-2 rounded-xl transition-colors cursor-pointer"
          >
            Dismiss
          </button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={activeSuggestion.onAction}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-2xl shadow-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            <span>{activeSuggestion.actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
