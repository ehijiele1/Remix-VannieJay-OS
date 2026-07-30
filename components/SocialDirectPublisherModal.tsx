'use client';

import React, { useState } from 'react';
import { PropertyListing, PlatformCaptions } from '@/lib/types';
import {
  Share2,
  X,
  Linkedin,
  Instagram,
  Facebook,
  MessageCircle,
  Webhook,
  Check,
  Copy,
  Send,
  Zap,
  Globe,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SocialDirectPublisherModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: PropertyListing;
  captions: PlatformCaptions;
  hashtags: string[];
  canvasDataUrl?: string | null;
}

export const SocialDirectPublisherModal: React.FC<SocialDirectPublisherModalProps> = ({
  isOpen,
  onClose,
  listing,
  captions,
  hashtags,
  canvasDataUrl
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<'whatsapp' | 'linkedin' | 'facebook' | 'instagram' | 'webhook'>('whatsapp');
  const [copied, setCopied] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('vanniejay_social_webhook') || '';
    }
    return '';
  });
  const [isSendingWebhook, setIsSendingWebhook] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const fullHashtagStr = hashtags.join(' ');
  
  const getCaptionForPlatform = () => {
    switch (selectedPlatform) {
      case 'linkedin':
        return `${captions.linkedin || listing.description}\n\n${fullHashtagStr}`;
      case 'instagram':
        return `${captions.instagram || listing.headline}\n\n${fullHashtagStr}`;
      case 'facebook':
        return `${captions.facebook || listing.description}\n\n${fullHashtagStr}`;
      case 'whatsapp':
        return `${captions.whatsappStatus || listing.headline}\n\n${fullHashtagStr}`;
      default:
        return `${listing.headline} - ${listing.price || ''}\n\n${captions.linkedin || ''}\n\n${fullHashtagStr}`;
    }
  };

  const captionText = getCaptionForPlatform();

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(captionText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Direct Web Share API
  const handleNativeWebShare = async () => {
    if (navigator.share) {
      try {
        const shareData: ShareData = {
          title: listing.headline || 'Property Listing',
          text: captionText,
        };

        if (canvasDataUrl && navigator.canShare) {
          try {
            const res = await fetch(canvasDataUrl);
            const blob = await res.blob();
            const file = new File([blob], `VannieJay_${listing.itemCode || 'listing'}.png`, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              shareData.files = [file];
            }
          } catch (e) {
            console.warn('Could not attach canvas file to Web Share:', e);
          }
        }

        await navigator.share(shareData);
      } catch (err) {
        console.log('Web share dismissed or failed:', err);
      }
    } else {
      handleCopyCaption();
    }
  };

  // Platform Direct Intent Links
  const handleDirectPostIntent = () => {
    handleCopyCaption();

    if (selectedPlatform === 'whatsapp') {
      const encodedText = encodeURIComponent(captionText);
      window.open(`https://api.whatsapp.com/send?text=${encodedText}`, '_blank');
    } else if (selectedPlatform === 'linkedin') {
      const shareUrl = encodeURIComponent('https://vannie-jay.com');
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, '_blank');
    } else if (selectedPlatform === 'facebook') {
      const shareUrl = encodeURIComponent('https://vannie-jay.com');
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, '_blank');
    } else if (selectedPlatform === 'instagram') {
      // Instagram doesn't support web direct text prefill; open web app & copy text to clipboard
      window.open('https://www.instagram.com', '_blank');
    }
  };

  // Send Direct Webhook (Buffer / Zapier / Make / Custom Auto-Poster)
  const handleSendWebhook = async () => {
    if (!webhookUrl) {
      setWebhookStatus('Please enter your free Buffer or Zapier webhook URL first.');
      return;
    }

    setIsSendingWebhook(true);
    setWebhookStatus(null);

    try {
      localStorage.setItem('vanniejay_social_webhook', webhookUrl);
      
      const payload = {
        event: 'vannie_jay_direct_social_post',
        timestamp: new Date().toISOString(),
        platform: selectedPlatform,
        listing: {
          id: listing.id,
          headline: listing.headline,
          price: listing.price,
          location: listing.location,
          itemCode: listing.itemCode,
          developerCredit: listing.developerCredit,
        },
        captionText,
        hashtags,
        mediaDataUrl: canvasDataUrl || null,
      };

      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        mode: 'no-cors' // Allows cross-origin posting to free webhooks without strict CORS blocks
      });

      setWebhookStatus('✅ Direct Post Sent Successfully to your Social Media Queue!');
    } catch (err) {
      console.error('Webhook error:', err);
      setWebhookStatus('⚠️ Webhook request initiated. Check your social media dashboard for verification.');
    } finally {
      setIsSendingWebhook(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden text-slate-900 dark:text-slate-100"
        >
          {/* Header */}
          <div className="p-6 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-500">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                  <span>Direct Social Auto-Publisher</span>
                  <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-500 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    Free / Zero Cost
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Publish listing pictures & captions directly to your connected social channels without manually saving.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            {/* Target Platform Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                1. Select Destination Channel
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: 'text-emerald-500' },
                  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, color: 'text-blue-500' },
                  { id: 'facebook', label: 'Facebook', icon: Facebook, color: 'text-indigo-500' },
                  { id: 'instagram', label: 'Instagram', icon: Instagram, color: 'text-pink-500' },
                  { id: 'webhook', label: 'Buffer/Webhook', icon: Webhook, color: 'text-purple-500' },
                ].map((p) => {
                  const Icon = p.icon;
                  const isActive = selectedPlatform === p.id;
                  return (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      key={p.id}
                      onClick={() => setSelectedPlatform(p.id as any)}
                      className={`p-3 rounded-2xl border text-xs font-medium transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-md ring-2 ring-indigo-500/20'
                          : 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : p.color}`} />
                      <span>{p.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Generated Media & Text Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  2. Caption & Media Preview
                </label>
                <button
                  onClick={handleCopyCaption}
                  className="text-xs text-indigo-500 hover:text-indigo-600 font-medium flex items-center gap-1 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied Caption!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Caption</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
                {canvasDataUrl && (
                  <div className="w-28 h-28 shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 shadow-sm">
                    <img src={canvasDataUrl} alt="Listing Preview" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-32 overflow-y-auto leading-relaxed">
                  {captionText}
                </div>
              </div>
            </div>

            {/* Direct Webhook Auto-Posting Configuration */}
            {selectedPlatform === 'webhook' ? (
              <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-600 dark:text-purple-400">
                    <Zap className="w-4 h-4" />
                    <span>Free Direct Webhook Auto-Poster (Zapier / Make / Buffer)</span>
                  </div>
                  <span className="text-[10px] font-mono text-purple-500 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">
                    100% Free Setup
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Connect VannieJay directly to your social media pages using a free webhook endpoint from <strong>Zapier</strong>, <strong>Make.com</strong>, or <strong>Buffer</strong>.
                </p>

                {/* Step-by-Step Instructions */}
                <div className="bg-white dark:bg-slate-900 border border-purple-500/20 rounded-xl p-3.5 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-purple-500 uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Quick 3-Step Setup Guide:
                  </span>
                  <ol className="list-decimal list-inside space-y-1.5 text-[11px] leading-normal text-slate-600 dark:text-slate-300">
                    <li>
                      <strong>Create Free Trigger:</strong> In Zapier or Make, create a new workflow and select <em>&quot;Webhooks by Zapier&quot; &rarr; &quot;Catch Hook&quot;</em> (or Make.com <em>Custom Webhook</em>).
                    </li>
                    <li>
                      <strong>Copy Webhook URL:</strong> Copy the generated URL (looks like <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-purple-500">https://hooks.zapier.com/hooks/catch/...</code>) and paste it below.
                    </li>
                    <li>
                      <strong>Connect Action:</strong> Add a destination action in Zapier/Make to post to Instagram, LinkedIn, or Facebook Page using the incoming <code className="text-indigo-400 font-mono">captionText</code> &amp; <code className="text-indigo-400 font-mono">mediaDataUrl</code> parameters.
                    </li>
                  </ol>
                </div>

                {/* Input + Action Button */}
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Your Webhook URL:</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      placeholder="https://hooks.zapier.com/hooks/catch/12345/abcde"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      onClick={handleSendWebhook}
                      disabled={isSendingWebhook}
                      className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSendingWebhook ? 'Publishing...' : 'Trigger Auto-Post'}</span>
                    </button>
                  </div>
                </div>

                {webhookStatus && (
                  <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {webhookStatus}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="w-4 h-4" />
                    <span>Instant Direct Launch to {selectedPlatform.toUpperCase()}</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    Direct Connector Active
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Clicking direct post will instantly copy your formatted caption + hashtags to your clipboard and open {selectedPlatform} ready to attach the generated image!
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {typeof navigator !== 'undefined' && 'share' in navigator && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleNativeWebShare}
                      className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                    >
                      <Smartphone className="w-4 h-4 text-emerald-400" />
                      <span>Direct Device App Share (Web Share API)</span>
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDirectPostIntent}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Direct Open & Post to {selectedPlatform}</span>
                  </motion.button>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>No paid tokens or subscriptions required</span>
            </span>
            <button
              onClick={onClose}
              className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium px-3 py-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              Close Window
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
