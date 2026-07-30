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
    <aside className="w-full md:w-72 border-r border-slate-200/80 bg-white/70 backdrop-blur-xl p-4 lg:p-5 flex flex-col justify-between shrink-0 text-slate-700">
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
          <div className="flex items-center justify-between px-1 mb-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-500" />
              <span>Workflow</span>
            </h2>
            <span className="text-[10px] font-mono text-slate-500 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
              v2.6
            </span>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  whileHover={{ scale: 1.01, x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-medium transition-all cursor-pointer group border ${
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-300' : 'text-slate-500 group-hover:text-indigo-500'}`} />
                    <span className="font-medium tracking-tight">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-mono font-medium px-2.5 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-indigo-500/20 text-indigo-200'
                          : 'bg-white text-emerald-600 border border-slate-200'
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

        <div className="space-y-3">
          {onOpenBrandAssets && (
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenBrandAssets}
              className="w-full py-2.5 px-3.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-semibold text-xs rounded-2xl flex items-center justify-between transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-500" />
                <span>Brand Assets</span>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </motion.button>
          )}

          <motion.div
            whileHover={{ scale: 1.01 }}
            className="p-4 bg-white border border-slate-200 rounded-2xl text-xs space-y-2.5 shadow-sm"
          >
            <div className="flex items-center gap-2 font-semibold text-slate-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Orbit Operating System</span>
            </div>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Every asset stays connected to the same campaign workspace so the journey feels calm, guided, and professional.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="pt-4 mt-6 border-t border-slate-200 text-[11px] text-slate-500 space-y-1">
        <p className="font-medium text-slate-600 flex items-center justify-between">
          <span>VannieJay Business Services</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </p>
        <p className="font-mono text-[10px] text-slate-500">Mission Control • AI Studio</p>
      </div>
    </aside>
  );
};
