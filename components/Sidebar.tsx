'use client';

import React from 'react';
import { FileText, Image as ImageIcon, Video, MessageSquareQuote, Sparkles, Layers, BarChart3, Calendar, Building2 } from 'lucide-react';
import { motion } from 'motion/react';

export type ActiveTab = 'input' | 'pictures' | 'video' | 'captions' | 'analytics' | 'calendar';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  hasGeneratedAssets: boolean;
  onOpenBrandAssets?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, hasGeneratedAssets, onOpenBrandAssets }) => {
  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: string; step: string }[] = [
    { id: 'input', label: '1. Property Input', step: '01', icon: FileText },
    { id: 'pictures', label: '2. Picture Generator', step: '02', icon: ImageIcon, badge: hasGeneratedAssets ? 'Ready' : undefined },
    { id: 'video', label: '3. Video Reel Studio', step: '03', icon: Video, badge: hasGeneratedAssets ? 'Ready' : undefined },
    { id: 'captions', label: '4. Caption & Hashtags', step: '04', icon: MessageSquareQuote, badge: hasGeneratedAssets ? 'Ready' : undefined },
    { id: 'analytics', label: '5. Reach Analytics', step: '05', icon: BarChart3, badge: 'Insights' },
    { id: 'calendar', label: '6. Content Calendar', step: '06', icon: Calendar, badge: 'Planner' },
  ];

  return (
    <aside className="w-full md:w-72 bg-slate-950/80 backdrop-blur-md border-r border-slate-800/80 p-5 flex flex-col justify-between shrink-0 text-slate-200">
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between px-2 mb-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Studio Navigation</span>
            </h2>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-900/80 border border-slate-800 px-2.5 py-0.5 rounded-full">
              Linear UI
            </span>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  whileHover={{ scale: 1.025, x: 3 }}
                  whileTap={{ scale: 0.975 }}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-xs font-medium transition-all cursor-pointer group relative ${
                    isActive
                      ? 'bg-slate-800/90 text-white shadow-md shadow-indigo-950/20 ring-1 ring-slate-700/60 border border-slate-700/50 backdrop-blur-md'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60 hover:border-slate-800/80 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-indigo-300'}`} />
                    <span className="font-medium tracking-tight">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-mono font-medium px-2.5 py-0.5 rounded-full backdrop-blur-md ${
                        isActive 
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' 
                          : 'bg-slate-900/80 text-emerald-400 border border-slate-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* Info Box & Brand Assets Settings Button */}
        <div className="space-y-3">
          {onOpenBrandAssets && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenBrandAssets}
              className="w-full py-2.5 px-3.5 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-bold text-xs rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-sm"
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-400" />
                <span>Brand Assets & Logo</span>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </motion.button>
          )}

          <motion.div
            whileHover={{ scale: 1.01 }}
            className="p-4 bg-slate-900/50 backdrop-blur-md border border-slate-800/80 rounded-2xl text-xs space-y-2.5 shadow-xs"
          >
            <div className="flex items-center gap-2 font-semibold text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>VannieJay Branding</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              All generated images & video reels automatically embed the official VannieJay watermark and property metadata.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-4 mt-6 border-t border-slate-800/80 text-[11px] text-slate-500 space-y-1">
        <p className="font-medium text-slate-300 flex items-center justify-between">
          <span>VannieJay Business Services</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </p>
        <p className="font-mono text-[10px] text-slate-500">Version 2.5 • Linear Studio</p>
      </div>
    </aside>
  );
};
