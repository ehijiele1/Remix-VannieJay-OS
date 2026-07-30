'use client';

import React, { useState } from 'react';
import { Share2, MessageCircle, Instagram, Facebook, Linkedin, Copy, Check, Sparkles } from 'lucide-react';
import { PlatformCaptions } from '@/lib/types';

interface MobileQuickShareDockProps {
  captions?: PlatformCaptions;
  headline?: string;
  onOpenAppInstaller?: () => void;
}

export const MobileQuickShareDock: React.FC<MobileQuickShareDockProps> = ({
  captions,
  headline,
  onOpenAppInstaller
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleShareNative = async () => {
    const textToShare = captions?.whatsappStatus || captions?.instagram || headline || 'Check out this property on VannieJay Content Studio!';
    if (navigator.share) {
      try {
        await navigator.share({
          title: headline || 'VannieJay Property Listing',
          text: textToShare
        });
      } catch (e) {
        console.log('Native share canceled or failed:', e);
      }
    } else {
      handleCopy(textToShare, 'native');
    }
  };

  const handleWhatsAppShare = () => {
    const text = captions?.whatsappStatus || captions?.instagram || headline || '';
    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const handleInstagramShare = () => {
    const text = captions?.instagram || headline || '';
    handleCopy(text, 'ig');
    window.open('https://instagram.com', '_blank');
  };

  const handleFacebookShare = () => {
    const text = captions?.facebook || headline || '';
    handleCopy(text, 'fb');
    window.open('https://facebook.com', '_blank');
  };

  const handleLinkedinShare = () => {
    const text = captions?.linkedin || headline || '';
    handleCopy(text, 'li');
    window.open('https://linkedin.com', '_blank');
  };

  return (
    <div className="w-full bg-[#0A2540] text-white p-3 rounded-2xl shadow-xl flex items-center justify-between gap-2 border border-white/10 my-4">
      <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
        <span className="text-[11px] font-bold uppercase tracking-wider text-white/80 shrink-0 hidden sm:inline flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          1-Tap Share:
        </span>

        {/* WhatsApp Status Button */}
        <button
          onClick={handleWhatsAppShare}
          className="bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-2xs"
          title="Share directly to WhatsApp Status"
        >
          <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
          <span>WhatsApp Status</span>
        </button>

        {/* Instagram Button */}
        <button
          onClick={handleInstagramShare}
          className="bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:opacity-90 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-2xs"
          title="Copy Instagram Caption & Launch IG"
        >
          <Instagram className="w-4 h-4" />
          <span>{copiedKey === 'ig' ? 'Copied & Opening!' : 'Instagram'}</span>
        </button>

        {/* Facebook Button */}
        <button
          onClick={handleFacebookShare}
          className="bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-2xs"
          title="Copy Facebook Post & Launch FB"
        >
          <Facebook className="w-4 h-4" />
          <span>{copiedKey === 'fb' ? 'Copied & Opening!' : 'Facebook'}</span>
        </button>

        {/* LinkedIn Button */}
        <button
          onClick={handleLinkedinShare}
          className="bg-[#0A66C2] hover:bg-[#0958a8] text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-2xs"
          title="Copy LinkedIn Post & Launch LinkedIn"
        >
          <Linkedin className="w-4 h-4" />
          <span>{copiedKey === 'li' ? 'Copied & Opening!' : 'LinkedIn'}</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={handleShareNative}
          className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl transition-all cursor-pointer"
          title="Native System Mobile Share"
        >
          {copiedKey === 'native' ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
        </button>

        {onOpenAppInstaller && (
          <button
            onClick={onOpenAppInstaller}
            className="bg-white text-[#0A2540] hover:bg-gray-100 font-bold text-xs px-2.5 py-2 rounded-xl transition-all cursor-pointer hidden md:flex items-center gap-1"
            title="Download Android APK / Samsung A71 App"
          >
            <span>Android APK</span>
          </button>
        )}
      </div>
    </div>
  );
};
