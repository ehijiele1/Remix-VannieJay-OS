'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Bookmark,
  Sparkles,
  Check,
  Plus,
  Trash2,
  Sliders,
  Layers,
  Palette,
  Tag,
  Grid,
  QrCode,
  Eye
} from 'lucide-react';
import {
  BrandTemplatePreset,
  PictureOverlayConfig,
  LogoPosition,
  TextBarColor,
  PictureTemplateStyle,
  PropertyBannerOverlay
} from '@/lib/types';
import {
  getBrandTemplates,
  addBrandTemplate,
  deleteBrandTemplate
} from '@/lib/brand-service';
import { motion, AnimatePresence } from 'motion/react';

interface BrandTemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentConfig: PictureOverlayConfig;
  onApplyTemplate: (newConfig: Partial<PictureOverlayConfig>) => void;
}

export const BrandTemplatesModal: React.FC<BrandTemplatesModalProps> = ({
  isOpen,
  onClose,
  currentConfig,
  onApplyTemplate
}) => {
  const [templates, setTemplates] = useState<BrandTemplatePreset[]>(() => getBrandTemplates());
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [isSavingNew, setIsSavingNew] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateDesc, setNewTemplateDesc] = useState('');

  const refreshTemplates = () => {
    setTemplates(getBrandTemplates());
  };

  if (!isOpen) return null;

  const handleApply = (template: BrandTemplatePreset) => {
    onApplyTemplate({
      logoPosition: template.logoPosition,
      logoSize: template.logoSize,
      logoOpacity: template.logoOpacity,
      textBarColor: template.textBarColor,
      fontSize: template.fontSize,
      showWatermark: template.showWatermark,
      templateStyle: template.templateStyle,
      bannerOverlay: template.bannerOverlay,
      showQrCode: template.showQrCode,
      qrPosition: template.qrPosition
    });

    setAppliedId(template.id);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleCreateNewPreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateName.trim()) return;

    const created = addBrandTemplate({
      name: newTemplateName.trim(),
      description: newTemplateDesc.trim() || undefined,
      logoPosition: currentConfig.logoPosition,
      logoSize: currentConfig.logoSize,
      logoOpacity: currentConfig.logoOpacity,
      textBarColor: currentConfig.textBarColor,
      fontSize: currentConfig.fontSize,
      showWatermark: currentConfig.showWatermark,
      templateStyle: currentConfig.templateStyle,
      bannerOverlay: currentConfig.bannerOverlay,
      showQrCode: currentConfig.showQrCode,
      qrPosition: currentConfig.qrPosition
    });

    setTemplates(getBrandTemplates());
    setNewTemplateName('');
    setNewTemplateDesc('');
    setIsSavingNew(false);
    setAppliedId(created.id);
  };

  const handleDeletePreset = (id: string, name: string) => {
    if (confirm(`Delete template preset "${name}"?`)) {
      deleteBrandTemplate(id);
      setTemplates(getBrandTemplates());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Bookmark className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                Brand Templates Library
                <Sparkles className="w-4 h-4 text-amber-500" />
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Save and apply custom watermark positions, logo placement grids, and layout overlays as reusable presets.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Action Bar: Save Current Configuration */}
          <div className="bg-slate-100 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sliders className="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <span className="font-extrabold text-slate-900 dark:text-slate-100 block">
                  Current Watermark Layout State
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Logo: {currentConfig.logoPosition} ({currentConfig.logoSize}px) • Bar: {currentConfig.textBarColor} • Style: {currentConfig.templateStyle || 'Classic'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsSavingNew(!isSavingNew)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Save Current Style as Preset</span>
            </button>
          </div>

          {/* Form to Save New Preset */}
          <AnimatePresence>
            {isSavingNew && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                onSubmit={handleCreateNewPreset}
                className="bg-indigo-500/5 border border-indigo-500/20 p-4 rounded-2xl space-y-3"
              >
                <div className="font-bold text-indigo-600 dark:text-indigo-400 text-xs">
                  Save New Brand Template Preset
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Preset Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newTemplateName}
                      onChange={(e) => setNewTemplateName(e.target.value)}
                      placeholder="e.g. Lekki Luxury Gold Preset"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Description (Optional)
                    </label>
                    <input
                      type="text"
                      value={newTemplateDesc}
                      onChange={(e) => setNewTemplateDesc(e.target.value)}
                      placeholder="e.g. Gold badge overlay for luxury duplex listings"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsSavingNew(false)}
                    className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-600 text-white font-bold rounded-lg shadow-sm"
                  >
                    Save Template
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Preset Cards Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Available Brand Presets ({templates.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template) => {
                const isApplied = appliedId === template.id;
                return (
                  <div
                    key={template.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                      isApplied
                        ? 'border-emerald-500 bg-emerald-500/5 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-indigo-400'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                          {template.name}
                        </h4>
                        {!template.id.startsWith('preset-') && (
                          <button
                            onClick={() => handleDeletePreset(template.id, template.name)}
                            className="text-slate-400 hover:text-red-500 p-1"
                            title="Delete Custom Preset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {template.description && (
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] mb-3">
                          {template.description}
                        </p>
                      )}

                      {/* Specs Badge Pills */}
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                        <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-md font-bold">
                          Logo: {template.logoPosition}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md font-bold">
                          Style: {template.templateStyle || 'Classic'}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md font-bold">
                          Bar: {template.textBarColor}
                        </span>
                        {template.bannerOverlay && template.bannerOverlay !== 'NONE' && (
                          <span className="px-2 py-0.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-md font-bold">
                            Banner: {template.bannerOverlay}
                          </span>
                        )}
                        {template.showQrCode && (
                          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-md font-bold">
                            QR Code ON
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleApply(template)}
                      className={`w-full py-2 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        isApplied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Applied to Canvas!</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4" />
                          <span>Apply Preset to Canvas</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
