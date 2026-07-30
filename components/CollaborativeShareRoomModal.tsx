'use client';

import React, { useState } from 'react';
import { Users, Copy, Check, Radio, Sparkles, X, ShieldCheck, UserPlus, Link } from 'lucide-react';
import { PropertyListing } from '@/lib/types';

interface CollaborativeShareRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: PropertyListing;
}

export const CollaborativeShareRoomModal: React.FC<CollaborativeShareRoomModalProps> = ({
  isOpen,
  onClose,
  listing
}) => {
  const [roomCode] = useState(() => `VJ-ROOM-${Math.floor(1000 + Math.random() * 9000)}`);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isLiveActive, setIsLiveActive] = useState(true);

  if (!isOpen) return null;

  const roomLink = `https://vanniejay.app/room/${roomCode}?property=${encodeURIComponent(listing.itemCode || 'listing')}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(roomLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const collaborators = [
    { name: 'You (Active Editor)', role: 'Lead Agent', color: 'bg-emerald-500' },
    { name: 'Amina Bello', role: 'Marketing Specialist', color: 'bg-indigo-500' },
    { name: 'Chidi Okonkwo', role: 'Sales Advisory Lead', color: 'bg-amber-500' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-extrabold border border-indigo-500/20">
            <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-500" />
            Live Sync Collaborative Room
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Team Real-Time Share Room
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Allow co-agents, agency directors, or copywriters to review and edit &ldquo;{listing.headline || 'Property Listing'}&rdquo; together in real time.
          </p>
        </div>

        {/* Live Status Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                Session Room: {roomCode}
              </span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                3 Team Members Currently Connected
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsLiveActive(!isLiveActive)}
            className={`px-3 py-1 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              isLiveActive
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-600'
            }`}
          >
            {isLiveActive ? '🟢 Live' : 'Paused'}
          </button>
        </div>

        {/* Active Collaborators */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-500" /> Active Team Members in Session:
          </span>
          <div className="space-y-2">
            {collaborators.map((c, idx) => (
              <div
                key={idx}
                className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${c.color}`} />
                  <div>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{c.name}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">{c.role}</span>
                  </div>
                </div>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-mono">
                  Syncing
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Share Link Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
            <Link className="w-3.5 h-3.5 text-indigo-500" /> Invite Room Link
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={roomLink}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-slate-700 dark:text-slate-300 focus:outline-none"
            />
            <button
              onClick={handleCopyLink}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
