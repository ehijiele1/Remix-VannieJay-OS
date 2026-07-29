'use client';

import React, { useState, useEffect } from 'react';
import { X, Upload, Palette, Building2, Type, Phone, Globe, Check, Sparkles, RefreshCw, Bookmark, Plus, Trash2, Layers } from 'lucide-react';
import { BrandAssets, DEFAULT_BRAND_ASSETS, BrandTemplatePreset } from '@/lib/types';
import { getBrandAssets, saveBrandAssets, getBrandTemplates, addBrandTemplate, deleteBrandTemplate } from '@/lib/brand-service';

interface BrandAssetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBrandUpdated?: (newAssets: BrandAssets) => void;
}

const PRESET_PALETTES = [
  { name: 'Navy & Gold (Classic Luxury)', primary: '#0f172a', secondary: '#1e293b', accent: '#f59e0b' },
  { name: 'Emerald & Mint (High ROI)', primary: '#064e3b', secondary: '#047857', accent: '#10b981' },
  { name: 'Royal Indigo (Modern Tech)', primary: '#1e1b4b', secondary: '#4338ca', accent: '#6366f1' },
  { name: 'Obsidian & Platinum', primary: '#09090b', secondary: '#27272a', accent: '#38bdf8' },
  { name: 'Crimson Estate (High Urgency)', primary: '#450a0a', secondary: '#991b1b', accent: '#ef4444' },
];

const FONTS = [
  { name: 'Plus Jakarta Sans', description: 'Modern, crisp geometric sans-serif' },
  { name: 'Sora', description: 'Futuristic, clean premium real estate look' },
  { name: 'Inter', description: 'Universal neutral display typography' },
  { name: 'Playfair Display', description: 'High-end luxury serif accent typography' },
  { name: 'Outfit', description: 'Bold, expressive marketing font' },
];

export const BrandAssetsModal: React.FC<BrandAssetsModalProps> = ({
  isOpen,
  onClose,
  onBrandUpdated,
}) => {
  const [modalTab, setModalTab] = useState<'identity' | 'templates'>('identity');
  const [assets, setAssets] = useState<BrandAssets>(() => getBrandAssets());
  const [templates, setTemplates] = useState<BrandTemplatePreset[]>(() => getBrandTemplates());
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setAssets(getBrandAssets());
      setTemplates(getBrandTemplates());
      setSaveSuccess(false);
    }
  }

  if (!isOpen) return null;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const base64 = uploadEvent.target?.result as string;
        setAssets((prev) => ({ ...prev, logoUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    saveBrandAssets(assets);
    if (onBrandUpdated) {
      onBrandUpdated(assets);
    }
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  const handleReset = () => {
    setAssets(DEFAULT_BRAND_ASSETS);
  };

  const handleCreatePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;

    addBrandTemplate({
      name: newPresetName.trim(),
      description: `Preset with watermark "${assets.watermarkText || 'Agency'}" and font ${assets.fontFamily}`,
      logoPosition: 'Top Right',
      logoSize: 100,
      logoOpacity: 0.9,
      textBarColor: 'Black',
      fontSize: 20,
      showWatermark: true,
      templateStyle: 'Luxury Gold',
      bannerOverlay: 'JUST LISTED'
    });

    setTemplates(getBrandTemplates());
    setNewPresetName('');
  };

  const handleDeletePreset = (id: string) => {
    deleteBrandTemplate(id);
    setTemplates(getBrandTemplates());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                Brand Studio & Preset Library
                <Sparkles className="w-4 h-4 text-amber-500" />
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure agency identity or manage saved watermark & overlay templates.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center">
            {/* Tab Selector */}
            <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-2xl">
              <button
                onClick={() => setModalTab('identity')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  modalTab === 'identity'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Brand Identity
              </button>
              <button
                onClick={() => setModalTab('templates')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  modalTab === 'templates'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Templates ({templates.length})
              </button>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {modalTab === 'templates' ? (
            <div className="space-y-6">
              {/* Save current config as preset card */}
              <form onSubmit={handleCreatePreset} className="p-4 bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/20 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <Plus className="w-4 h-4" />
                  <span>Save Current Brand & Watermark as Preset</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    placeholder="e.g. Modern Gold Watermark Bar"
                    className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                  >
                    Save Preset
                  </button>
                </div>
              </form>

              {/* Template List */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> Saved Watermark & Brand Presets
                </h3>
                {templates.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No saved brand templates found. Create one above.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {templates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between gap-3 hover:border-indigo-500/40 transition-all"
                      >
                        <div>
                          <span className="font-extrabold text-slate-900 dark:text-slate-100 block text-xs">
                            {tpl.name}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            Style: {tpl.templateStyle} | Overlay: {tpl.bannerOverlay} | Watermark: {tpl.showWatermark ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePreset(tpl.id)}
                          className="p-2 text-slate-400 hover:text-red-500 rounded-xl transition-colors"
                          title="Delete Preset"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> Agency Profile & Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Agency / Business Name
                </label>
                <input
                  type="text"
                  value={assets.agencyName}
                  onChange={(e) => setAssets({ ...assets, agencyName: e.target.value })}
                  placeholder="e.g. VannieJay Business Services"
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Custom Watermark Line
                </label>
                <input
                  type="text"
                  value={assets.watermarkText}
                  onChange={(e) => setAssets({ ...assets, watermarkText: e.target.value })}
                  placeholder="e.g. Powered by VannieJay Engine"
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> Contact Phone
                </label>
                <input
                  type="text"
                  value={assets.phone}
                  onChange={(e) => setAssets({ ...assets, phone: e.target.value })}
                  placeholder="+234 800 000 0000"
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Globe className="w-3 h-3" /> Official Website
                </label>
                <input
                  type="text"
                  value={assets.website}
                  onChange={(e) => setAssets({ ...assets, website: e.target.value })}
                  placeholder="www.vanniejay.com"
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Logo Upload */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" /> Agency Watermark Logo
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="w-20 h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-300 dark:border-slate-700 shrink-0">
                {assets.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={assets.logoUrl} alt="Agency Logo Preview" className="max-w-full max-h-full object-contain p-2" />
                ) : (
                  <span className="text-xs text-slate-400 font-bold">No Logo</span>
                )}
              </div>
              <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Upload a transparent PNG logo to overlay automatically on picture assets.
                </p>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Image File
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  {assets.logoUrl && (
                    <button
                      onClick={() => setAssets({ ...assets, logoUrl: '' })}
                      className="px-3 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-red-500/10 hover:text-red-600 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl transition-colors"
                    >
                      Remove Logo
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Brand Color Palette */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" /> Brand Color Palette
            </h3>
            
            {/* Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
              {PRESET_PALETTES.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() =>
                    setAssets({
                      ...assets,
                      primaryColor: preset.primary,
                      secondaryColor: preset.secondary,
                      accentColor: preset.accent,
                    })
                  }
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    assets.primaryColor === preset.primary
                      ? 'border-indigo-500 bg-indigo-500/5 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {preset.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: preset.primary }} />
                    <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: preset.secondary }} />
                    <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: preset.accent }} />
                  </div>
                </button>
              ))}
            </div>

            {/* Hex Inputs */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Primary Hex
                </label>
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
                  <input
                    type="color"
                    value={assets.primaryColor}
                    onChange={(e) => setAssets({ ...assets, primaryColor: e.target.value })}
                    className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={assets.primaryColor}
                    onChange={(e) => setAssets({ ...assets, primaryColor: e.target.value })}
                    className="w-full bg-transparent text-xs font-mono font-bold dark:text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Secondary Hex
                </label>
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
                  <input
                    type="color"
                    value={assets.secondaryColor}
                    onChange={(e) => setAssets({ ...assets, secondaryColor: e.target.value })}
                    className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={assets.secondaryColor}
                    onChange={(e) => setAssets({ ...assets, secondaryColor: e.target.value })}
                    className="w-full bg-transparent text-xs font-mono font-bold dark:text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Accent Hex
                </label>
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
                  <input
                    type="color"
                    value={assets.accentColor}
                    onChange={(e) => setAssets({ ...assets, accentColor: e.target.value })}
                    className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={assets.accentColor}
                    onChange={(e) => setAssets({ ...assets, accentColor: e.target.value })}
                    className="w-full bg-transparent text-xs font-mono font-bold dark:text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Typography Preference */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5" /> Marketing Typography Preference
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FONTS.map((font) => (
                <button
                  key={font.name}
                  onClick={() => setAssets({ ...assets, fontFamily: font.name })}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    assets.fontFamily === font.name
                      ? 'border-indigo-500 bg-indigo-500/5 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm text-slate-900 dark:text-slate-100" style={{ fontFamily: font.name }}>
                    {font.name}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{font.description}</p>
                </button>
              ))}
            </div>
          </div>
          </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
          <button
            onClick={handleReset}
            className="px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  Saved Brand Profile!
                </>
              ) : (
                <>Apply Brand Identity</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
