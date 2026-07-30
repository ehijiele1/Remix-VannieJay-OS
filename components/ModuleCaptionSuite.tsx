'use client';

import React, { useState } from 'react';
import { PlatformCaptions, PropertyListing } from '@/lib/types';
import {
  MessageSquareQuote,
  Copy,
  Check,
  Hash,
  Lightbulb,
  Share2,
  Linkedin,
  Instagram,
  Facebook,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Loader2,
  Send,
  Globe,
  Search,
  Link2,
  Columns,
  Zap,
  Crown,
  TrendingUp,
  Heart
} from 'lucide-react';
import { motion } from 'motion/react';
import { SocialDirectPublisherModal } from '@/components/SocialDirectPublisherModal';

interface ModuleCaptionSuiteProps {
  captions: PlatformCaptions;
  hashtags: string[];
  listing?: PropertyListing;
  onRefreshContent?: () => void;
  isAiGenerating?: boolean;
}

export const ModuleCaptionSuite: React.FC<ModuleCaptionSuiteProps> = ({
  captions,
  hashtags,
  listing,
  onRefreshContent,
  isAiGenerating
}) => {
  const [activePlatform, setActivePlatform] = useState<'linkedin' | 'instagram' | 'facebook' | 'whatsapp' | 'seo'>('linkedin');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'standard' | 'compare' | 'all-cards'>('standard');
  const [copyNotification, setCopyNotification] = useState<string | null>(null);
  const [toneA, setToneA] = useState<'Luxury' | 'Urgent' | 'Investor' | 'Family'>('Luxury');
  const [toneB, setToneB] = useState<'Luxury' | 'Urgent' | 'Investor' | 'Family'>('Urgent');

  const handleCopy = (text: string, key: string, label?: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    if (label) {
      setCopyNotification(`${label} copied to clipboard!`);
      setTimeout(() => setCopyNotification(null), 3000);
    }
    setTimeout(() => {
      setCopiedKey(null);
    }, 2000);
  };

  const generateToneCaption = (
    platformKey: string,
    tone: 'Luxury' | 'Urgent' | 'Investor' | 'Family'
  ) => {
    const headline = listing?.headline || 'Exclusive Real Estate Listing';
    const price = listing?.showPrice && listing?.price ? listing.price : '';
    const location = listing?.location || 'Prime Axis';
    const code = listing?.itemCode ? `[Ref: ${listing.itemCode}]` : '';

    if (tone === 'Luxury') {
      if (platformKey === 'linkedin') {
        return `👑 Exquisite Architectural Marvel: ${headline} in ${location}.\n\nCrafted for discerning individuals and ultra-high-net-worth investors seeking unrivaled luxury. ${listing?.description || ''}\n\n${price ? `💰 Offered at: ${price}\n` : ''}${code ? `📌 Listing Ref: ${code}\n` : ''}Marketed exclusively by VannieJay Private Client Services.\n\nDM or call to request a private white-glove inspection dossier.`;
      }
      if (platformKey === 'instagram') {
        return `✨ Unrivaled Elegance • ${headline} 🏛️\n\n${price ? `Price: ${price} • ` : ''}${location}\n\nStep into architectural perfection. ${listing?.description?.slice(0, 120) || ''}...\n\n🔑 ${code}\n👉 DM for VIP private viewing allocation.`;
      }
      if (platformKey === 'whatsapp') {
        return `👑 LUXURY EDITION: ${headline.slice(0, 40)}\n📍 ${location}\n${price ? `💰 ${price}\n` : ''}VIP Private inspection dossiers available. Contact VannieJay now.`;
      }
      return `✨ Luxury Portfolio Presentation: ${headline}.\n\nAn architectural masterwork in ${location} designed for elevated living. ${listing?.description || ''}\n\n${price ? `Investment: ${price}` : ''}\nContact VannieJay Business Services for private viewing.`;
    }

    if (tone === 'Urgent') {
      if (platformKey === 'linkedin') {
        return `⚡ URGENT MARKET OPPORTUNITY: ${headline} in ${location}.\n\nMotivated seller / distress terms available for immediate allocation. This ${listing?.propertyType || 'property'} is priced below market average for swift acquisition.\n\n${price ? `🔥 FLASH PRICE: ${price}\n` : ''}${code ? `📌 Ref: ${code}\n` : ''}Immediate deed verification ready.\n\nDM or call VannieJay Business Services now before allocation closes!`;
      }
      if (platformKey === 'instagram') {
        return `🚨 URGENT NOTICE • ${headline}! 🏃‍♂️💨\n\n${price ? `⚡ REDUCED PRICE: ${price}` : '⚡ Limited Units Remaining'}\n📍 ${location}\n\nAct fast! First serious deposit secures allocation. ${listing?.description?.slice(0, 100) || ''}\n\n👉 Send a DM right now to secure this unit!`;
      }
      if (platformKey === 'whatsapp') {
        return `⚡ URGENT FLASH OFFER: ${headline.slice(0, 40)}\n📍 ${location}\n${price ? `🔴 ${price}\n` : ''}🚨 1 Unit Remaining! Send DM now for instant allocation!`;
      }
      return `⚡ URGENT NOTICE: ${headline} in ${location}.\n\nPrice adjusted for immediate close. Instant allocation upon deposit.\n\n${price ? `Price: ${price}` : ''}\nContact VannieJay immediately to lock in this offer.`;
    }

    if (tone === 'Investor') {
      if (platformKey === 'linkedin') {
        return `📈 HIGH-YIELD ASSET: ${headline} in ${location}.\n\nStrong capital growth projection with projected rental yields of 12-15% per annum. Secure title and direct allocation.\n\n${price ? `💰 Asset Value: ${price}\n` : ''}${code ? `📌 Item Code: ${code}\n` : ''}Marketed by VannieJay Investment Advisory.\n\nRequest financial breakdown & valuation documentation via DM.`;
      }
      if (platformKey === 'instagram') {
        return `📈 Land Banking & ROI Asset • ${headline} 💼\n\n${price ? `💰 Investment Value: ${price}\n` : ''}📍 High-yield growth corridor in ${location}.\n\n🔑 ${code}\n👉 DM for ROI analysis & title documents.`;
      }
      if (platformKey === 'whatsapp') {
        return `📈 INVESTOR ALERT: ${headline.slice(0, 40)}\n📍 ${location}\n${price ? `💰 ${price}\n` : ''}High rental yield + instant allocation. DM for ROI model.`;
      }
      return `📈 Capital Growth Showcase: ${headline} in ${location}.\n\nHigh-return property suited for portfolio expansion.\n\n${price ? `Price: ${price}` : ''}\nInquire with VannieJay Business Services.`;
    }

    // Family
    if (platformKey === 'linkedin') {
      return `🏡 Welcome Home: ${headline} in ${location}.\n\nDesigned for modern family comfort, security, and peaceful living in a gated enclave. ${listing?.description || ''}\n\n${price ? `💰 Price: ${price}\n` : ''}${code ? `📌 Ref: ${code}\n` : ''}Contact VannieJay to schedule a family walkthrough tour.`;
    }
    if (platformKey === 'instagram') {
      return `🏡 The Perfect Family Sanctuary • ${headline} 💖\n\n📍 ${location}\n${price ? `💰 ${price}` : ''}\n\nSafe, serene, and spacious. DM to book a family inspection!`;
    }
    if (platformKey === 'whatsapp') {
      return `🏡 FAMILY HOME: ${headline.slice(0, 40)}\n📍 ${location}\n${price ? `💰 ${price}\n` : ''}Gated security & serene environment. DM to inspect!`;
    }
    return `🏡 Family Living Showcase: ${headline} in ${location}.\n\n${price ? `Price: ${price}` : ''}\nSchedule your visit today with VannieJay Business Services.`;
  };

  const platforms = [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      icon: Linkedin,
      desc: '3–5 professional sentences for corporate investors & high-net-worth buyers.',
      text: captions.linkedin || ''
    },
    {
      id: 'instagram',
      label: 'Instagram',
      icon: Instagram,
      desc: '1–3 punchy sentences with light emoji usage and call-to-action.',
      text: captions.instagram || ''
    },
    {
      id: 'facebook',
      label: 'Facebook',
      icon: Facebook,
      desc: '2–4 conversational yet structured sentences for community buyers.',
      text: captions.facebook || ''
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp Status',
      icon: MessageCircle,
      desc: 'Max 25 words designed for instant 5-second reader engagement.',
      text: captions.whatsappStatus || ''
    },
    {
      id: 'seo',
      label: 'SEO & Web Listing',
      icon: Globe,
      desc: 'SEO Title, URL Slug, and 150-160 char Meta Description for websites & blogs.',
      text: ''
    }
  ];

  // Calculate SEO properties
  const rawHeadline = listing?.headline || listing?.title || 'Luxury Property For Sale';
  const seoTitle = `${rawHeadline.slice(0, 50)} | ${listing?.location ? listing.location.split(',')[0] : 'Nigeria'} | VannieJay`;
  const cleanSlug = `${rawHeadline.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}${listing?.itemCode ? `-${listing.itemCode.toLowerCase()}` : ''}`;
  
  const rawMeta = `Explore this premium ${listing?.propertyType || 'Property'} in ${listing?.location || 'prime axis'}. ${listing?.price ? `Priced at ${listing.price}. ` : ''}Verified title & instant allocation. Contact VannieJay Business Services today.`;
  const metaDescription = rawMeta.length > 160 ? `${rawMeta.slice(0, 157)}...` : rawMeta;

  // Categorize Hashtags
  const categorizedHashtags = {
    linkedin: [
      '#NigerianRealEstate', '#PropertyInvestment', '#RealEstateROI', '#CommercialProperty', 
      '#LandBanking', '#RealEstateDeveloper', '#CapitalAppreciation'
    ],
    instagram: [
      '#LagosLuxuryHomes', '#InteriorDesignLagos', '#DreamHomeNigeria', '#HouseHuntingLagos', 
      '#PropertyReels', '#VannieJayListings', '#HomeTour'
    ],
    whatsapp: [
      '#LekkiProperties', '#AbujaRealEstate', '#NigeriaProperties', '#DirectMandate', 
      '#InstantAllocation', '#NigeriaPropertyMarket', '#PropertyForSale'
    ]
  };

  const currentPlatformObj = platforms.find((p) => p.id === activePlatform) || platforms[0];
  const allHashtagsStr = hashtags.join(' ');
  const fullBundleText = activePlatform === 'seo'
    ? `Title: ${seoTitle}\nSlug: ${cleanSlug}\nMeta Description: ${metaDescription}`
    : `${currentPlatformObj.text}\n\n${allHashtagsStr}`;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Title Header */}
      <motion.div
        whileHover={{ scale: 1.002 }}
        className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
      >
        <div>
          <h2 className="font-heading text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-indigo-500" />
            <span>Multi-Platform Caption, SEO & Hashtag Suite</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Platform-optimized marketing copy & website SEO metadata engineered for real estate audiences.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setViewMode(viewMode === 'all-cards' ? 'standard' : 'all-cards')}
            className={`font-semibold text-xs px-4 py-2.5 rounded-full shadow-sm flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === 'all-cards'
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Columns className="w-4 h-4 text-indigo-400" />
            <span>{viewMode === 'all-cards' ? 'Tab View' : 'All Platform Cards Grid'}</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setViewMode(viewMode === 'compare' ? 'standard' : 'compare')}
            className={`font-semibold text-xs px-4 py-2.5 rounded-full shadow-sm flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === 'compare'
                ? 'bg-purple-600 hover:bg-purple-500 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Columns className="w-4 h-4 text-purple-400" />
            <span>{viewMode === 'compare' ? 'Exit Compare' : 'Compare Tones'}</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleCopy(fullBundleText, 'full-bundle', 'Full Bundle')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-full shadow-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            {copiedKey === 'full-bundle' ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Full Bundle Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Bundle</span>
              </>
            )}
          </motion.button>

          {listing && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsShareModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-full shadow-sm flex items-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Direct Auto-Publish</span>
            </motion.button>
          )}

          {onRefreshContent && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onRefreshContent}
              disabled={isAiGenerating}
              className="bg-slate-900 dark:bg-slate-100 disabled:bg-slate-500 text-white dark:text-slate-900 font-medium text-xs px-4 py-2.5 rounded-full shadow-sm flex items-center gap-2 transition-all cursor-pointer"
            >
              {isAiGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Rewriting...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 text-indigo-400" />
                  <span>Refresh AI Captions</span>
                </>
              )}
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Copy Notification Toast Banner */}
      {copyNotification && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="bg-emerald-600 text-white font-medium text-xs px-4 py-3 rounded-2xl shadow-md flex items-center justify-between gap-3 border border-emerald-500"
        >
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>{copyNotification}</span>
          </div>
          <span className="text-[10px] font-mono bg-emerald-700/60 px-2 py-0.5 rounded-full">Clipboard Sync</span>
        </motion.div>
      )}

      {/* All Platform Cards Grid Mode */}
      {viewMode === 'all-cards' ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Columns className="w-5 h-5 text-indigo-500" />
                <span>All Platform Social Media Cards</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Individual platform caption cards. Click any 'Copy to Clipboard' button to grab the specific platform text instantly.
              </p>
            </div>
            <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
              4 Active Social Channels
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {platforms.filter((p) => p.id !== 'seo').map((platform) => {
              const Icon = platform.icon;
              const text = platform.text;
              const isCopied = copiedKey === platform.id;

              return (
                <div
                  key={platform.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex flex-col justify-between gap-4 hover:border-indigo-500/40 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                            {platform.label} Caption
                          </h4>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                            {text.length} chars • ~{text ? text.split(/\s+/).length : 0} words
                          </span>
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleCopy(text, platform.id, platform.label)}
                        className={`text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-200" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy to Clipboard</span>
                          </>
                        )}
                      </motion.button>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                      {platform.desc}
                    </p>

                    <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl font-sans text-xs text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap min-h-[140px]">
                      {text || 'No caption generated.'}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Ready to post</span>
                    <button
                      onClick={() => handleCopy(`${text}\n\n${hashtags.join(' ')}`, `full-${platform.id}`, `${platform.label} + Hashtags`)}
                      className="text-indigo-500 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy with Hashtags</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : viewMode === 'compare' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Columns className="w-5 h-5 text-purple-500" />
                <span>Side-by-Side AI Tone & Copy Comparison</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compare conversion strategy, vocabulary, and call-to-actions across two distinct messaging tones for the same listing.
              </p>
            </div>

            {/* Target Platform Selector for Comparison */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
              {[
                { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
                { id: 'instagram', label: 'Instagram', icon: Instagram },
                { id: 'facebook', label: 'Facebook', icon: Facebook },
                { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
              ].map((p) => {
                const Icon = p.icon;
                const isActive = activePlatform === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setActivePlatform(p.id as any)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Split Comparison Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tone A Column */}
            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Tone A Strategy
                  </span>
                </div>

                {/* Tone A Selector */}
                <div className="flex items-center gap-1">
                  {(['Luxury', 'Urgent', 'Investor', 'Family'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setToneA(t)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                        toneA === t
                          ? 'bg-amber-600 text-white border-amber-500 shadow-2xs'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Caption Text Box */}
              {(() => {
                const textA = generateToneCaption(activePlatform, toneA);
                return (
                  <div className="space-y-3">
                    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl font-sans text-xs text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap min-h-[180px]">
                      {textA}
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <span className="font-mono">
                        {textA.length} Chars • ~{textA.split(/\s+/).length} Words
                      </span>
                      <button
                        onClick={() => handleCopy(textA, 'tone-a')}
                        className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        {copiedKey === 'tone-a' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'tone-a' ? 'Tone A Copied!' : 'Copy Tone A'}</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Tone B Column */}
            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-purple-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Tone B Strategy
                  </span>
                </div>

                {/* Tone B Selector */}
                <div className="flex items-center gap-1">
                  {(['Luxury', 'Urgent', 'Investor', 'Family'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setToneB(t)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                        toneB === t
                          ? 'bg-purple-600 text-white border-purple-500 shadow-2xs'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Caption Text Box */}
              {(() => {
                const textB = generateToneCaption(activePlatform, toneB);
                return (
                  <div className="space-y-3">
                    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl font-sans text-xs text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap min-h-[180px]">
                      {textB}
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <span className="font-mono">
                        {textB.length} Chars • ~{textB.split(/\s+/).length} Words
                      </span>
                      <button
                        onClick={() => handleCopy(textB, 'tone-b')}
                        className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        {copiedKey === 'tone-b' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'tone-b' ? 'Tone B Copied!' : 'Copy Tone B'}</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Platform Captions & SEO Generator */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <Share2 className="w-4 h-4 text-indigo-400" />
            <h3 className="font-heading text-base font-bold text-slate-900 dark:text-slate-100">
              Platform Captions & SEO Metadata
            </h3>
          </div>

          {/* Platform Tab Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {platforms.map((p) => {
              const Icon = p.icon;
              const isActive = activePlatform === p.id;
              return (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  key={p.id}
                  onClick={() => setActivePlatform(p.id as any)}
                  className={`py-2.5 px-2 rounded-2xl border text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{p.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* SEO View Mode */}
          {activePlatform === 'seo' ? (
            <div className="space-y-4 pt-2">
              <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                      Google & Website SEO Optimizer
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-indigo-500 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                    SEO Ready
                  </span>
                </div>

                {/* SEO Property Title */}
                <div className="space-y-1.5 bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      1. SEO Web Title:
                    </span>
                    <button
                      onClick={() => handleCopy(seoTitle, 'seo-title')}
                      className="text-[10px] font-semibold text-indigo-500 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === 'seo-title' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'seo-title' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-xs font-medium text-slate-900 dark:text-slate-100 font-mono bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200/50">
                    {seoTitle}
                  </p>
                </div>

                {/* URL Slug */}
                <div className="space-y-1.5 bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                      <Link2 className="w-3 h-3 text-indigo-400" /> 2. Web URL Slug:
                    </span>
                    <button
                      onClick={() => handleCopy(cleanSlug, 'seo-slug')}
                      className="text-[10px] font-semibold text-indigo-500 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === 'seo-slug' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'seo-slug' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200/50">
                    /properties/{cleanSlug}
                  </p>
                </div>

                {/* Meta Description */}
                <div className="space-y-1.5 bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      3. Meta Description ({metaDescription.length} / 160 chars):
                    </span>
                    <button
                      onClick={() => handleCopy(metaDescription, 'seo-meta')}
                      className="text-[10px] font-semibold text-indigo-500 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === 'seo-meta' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'seo-meta' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-200/50">
                    {metaDescription}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Standard Social Caption Box */
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {currentPlatformObj.desc}
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCopy(currentPlatformObj.text, currentPlatformObj.id)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0"
                >
                  {copiedKey === currentPlatformObj.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Caption</span>
                    </>
                  )}
                </motion.button>
              </div>

              {/* CTA Variation Picker Buttons */}
              <div className="space-y-1.5 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" /> Suggested Call-to-Action Variations:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    `📩 DM 'WALKTHROUGH' for instant private tour & floorplan details.`,
                    `🔗 Click the link in bio to schedule a private site inspection.`,
                    `💬 Comment 'INSPECT' below and we'll send the full price sheet.`,
                    `📞 Call / WhatsApp direct for verified title & allocation terms.`
                  ].map((cta, cIdx) => (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => {
                        const updatedText = `${currentPlatformObj.text}\n\n👉 ${cta}`;
                        handleCopy(updatedText, `cta-${cIdx}`);
                        alert(`CTA copied to clipboard and appended to caption!`);
                      }}
                      className="text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-slate-800 dark:text-slate-200 px-2.5 py-1 rounded-xl transition-all cursor-pointer shadow-2xs"
                    >
                      {cta.slice(0, 36)}...
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl font-sans text-sm text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                {currentPlatformObj.text || 'No caption generated yet.'}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Categorized Hashtags & Strategy Tips */}
        <div className="lg:col-span-5 space-y-6">
          {/* Categorized Hashtags */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-indigo-400" />
                <h3 className="font-heading text-base font-bold text-slate-900 dark:text-slate-100">
                  Categorized Platform Hashtags
                </h3>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCopy(hashtags.join(' '), 'all-hashtags')}
                className="text-xs text-indigo-500 hover:text-indigo-600 font-semibold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'all-hashtags' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied All</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy All</span>
                  </>
                )}
              </motion.button>
            </div>

            {/* Categorized Hashtag Groups */}
            <div className="space-y-3.5">
              {[
                { label: '💼 LinkedIn Professional & B2B', tags: categorizedHashtags.linkedin, keyName: 'cat-linkedin' },
                { label: '📸 Instagram & TikTok Lifestyle', tags: categorizedHashtags.instagram, keyName: 'cat-instagram' },
                { label: '💬 WhatsApp & Local Community', tags: categorizedHashtags.whatsapp, keyName: 'cat-whatsapp' }
              ].map((grp, gIdx) => (
                <div key={gIdx} className="bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      {grp.label}
                    </span>
                    <button
                      onClick={() => handleCopy(grp.tags.join(' '), grp.keyName)}
                      className="text-[10px] font-semibold text-indigo-500 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === grp.keyName ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === grp.keyName ? 'Copied' : 'Copy Set'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {grp.tags.map((ht, htIdx) => (
                      <span
                        key={htIdx}
                        onClick={() => handleCopy(ht, `ht-cat-${gIdx}-${htIdx}`)}
                        className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-[11px] font-mono px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-400 cursor-pointer transition-all"
                      >
                        {ht}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Marketing Strategy Recommendations */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <Lightbulb className="w-4 h-4 text-indigo-400" />
              <h3 className="font-heading text-base font-bold text-slate-900 dark:text-slate-100">
                VannieJay Strategy Tips
              </h3>
            </div>

            <ul className="space-y-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                <span>
                  <strong className="text-slate-900 dark:text-slate-100">Catalog Consistency:</strong> Always place Price + Item Code at the top of WhatsApp Broadcasts.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                <span>
                  <strong className="text-slate-900 dark:text-slate-100">Peak Posting Times:</strong> LinkedIn (8:00 AM – 10:00 AM) and WhatsApp Statuses (6:00 PM – 9:00 PM).
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      )}

      {listing && (
        <SocialDirectPublisherModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          listing={listing}
          captions={captions}
          hashtags={hashtags}
        />
      )}
    </div>
  );
};

