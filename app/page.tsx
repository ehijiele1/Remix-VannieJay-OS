'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  PropertyListing,
  PRESET_LISTINGS,
  StoryboardScene,
  PlatformCaptions,
  MarketingAssetsResult,
  VaultItem
} from '@/lib/types';
import { generateLocalMarketingContent, generateMarketingContentWithAI } from '@/lib/ai-service';
import { saveVaultItem, getVaultItems } from '@/lib/vault-service';
import { Header } from '@/components/Header';
import { Sidebar, ActiveTab } from '@/components/Sidebar';
import { ModulePropertyInput } from '@/components/ModulePropertyInput';
import { ModulePictureGenerator } from '@/components/ModulePictureGenerator';
import { ModuleVideoGenerator } from '@/components/ModuleVideoGenerator';
import { ModuleCaptionSuite } from '@/components/ModuleCaptionSuite';
import { ModuleAnalytics } from '@/components/ModuleAnalytics';
import { ModuleContentCalendar } from '@/components/ModuleContentCalendar';
import { ApiSettingsModal } from '@/components/ApiSettingsModal';
import { BulkExportModal } from '@/components/BulkExportModal';
import { AndroidApkModal } from '@/components/AndroidApkModal';
import { KeyboardShortcutsModal } from '@/components/KeyboardShortcutsModal';
import { MobileQuickShareDock } from '@/components/MobileQuickShareDock';
import { SocialDirectPublisherModal } from '@/components/SocialDirectPublisherModal';
import { BrandAssetsModal } from '@/components/BrandAssetsModal';
import { CollaborativeShareRoomModal } from '@/components/CollaborativeShareRoomModal';
import { AiMarketingDirectorBar } from '@/components/AiMarketingDirectorBar';
import { useTheme } from '@/lib/theme-context';
import { CheckCircle2 } from 'lucide-react';

export default function Home() {
  const { resolvedTheme: theme, toggleTheme: handleToggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<ActiveTab>('input');
  const [listing, setListing] = useState<PropertyListing>(PRESET_LISTINGS[0]);

  // Modal States
  const [isApiSettingsOpen, setIsApiSettingsOpen] = useState(false);
  const [isBulkExportOpen, setIsBulkExportOpen] = useState(false);
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isDirectPublisherOpen, setIsDirectPublisherOpen] = useState(false);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isCollaborativeRoomOpen, setIsCollaborativeRoomOpen] = useState(false);
  const [saveToast, setSaveToast] = useState(false);
  const [vaultItemsList, setVaultItemsList] = useState<VaultItem[]>([]);

  // Load saved listing from localStorage after initial hydration
  useEffect(() => {
    try {
      const saved = localStorage.getItem('vanniejay_listing');
      if (saved) {
        const parsed = JSON.parse(saved);
        setTimeout(() => setListing(parsed), 0);
      }
      setTimeout(() => setVaultItemsList(getVaultItems()), 0);
    } catch (e) {
      console.warn('Could not parse saved listing:', e);
    }
  }, []);

  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [hasGeneratedAssets, setHasGeneratedAssets] = useState(true);

  const workflowProgress = activeTab === 'input' ? 24 : activeTab === 'pictures' ? 48 : activeTab === 'video' ? 72 : activeTab === 'captions' ? 88 : activeTab === 'analytics' ? 96 : 100;
  const workflowLabel = hasGeneratedAssets ? 'Campaign assets are ready for review' : 'Build your campaign from the property brief';
  const nextAction = activeTab === 'input'
    ? 'Complete the property brief'
    : activeTab === 'pictures'
      ? 'Review generated visuals'
      : activeTab === 'video'
        ? 'Fine-tune the reel storyboard'
        : activeTab === 'captions'
          ? 'Polish captions and hashtags'
          : 'Inspect performance and publish';

  // Initialize generated marketing assets
  const initialGenerated = generateLocalMarketingContent(listing);
  const [captions, setCaptions] = useState<PlatformCaptions>(initialGenerated.captions);
  const [hashtags, setHashtags] = useState<string[]>(initialGenerated.hashtags);
  const [storyboardScenes, setStoryboardScenes] = useState<StoryboardScene[]>(
    initialGenerated.videoStoryboard.scenes
  );
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Save changes to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('vanniejay_listing', JSON.stringify(listing));
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setTimeout(() => setLastSavedTime(timeStr), 0);
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }, [listing]);

  // Primary Generate Action
  const handleGenerateAll = useCallback(async (forceRewrite: boolean = false) => {
    setIsAiGenerating(true);
    try {
      const result: MarketingAssetsResult = await generateMarketingContentWithAI(listing);
      setCaptions(result.captions);
      setHashtags(result.hashtags);
      setStoryboardScenes(result.videoStoryboard.scenes);
      setHasGeneratedAssets(true);

      // Save listing & generated content into eFlier Vault with versioning
      saveVaultItem(
        listing,
        result.captions,
        result.hashtags,
        result.videoStoryboard.scenes,
        {
          isNewVersion: forceRewrite,
          variantType: forceRewrite ? 'Repurposed' : 'Original'
        }
      );

      setVaultItemsList(getVaultItems());

      if (!forceRewrite) {
        setActiveTab('pictures');
      }
    } catch (err) {
      console.error('Generation failed:', err);
    } finally {
      setIsAiGenerating(false);
    }
  }, [listing]);

  // Global Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+G or Cmd+G: Generate
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        handleGenerateAll(false);
      }
      // Ctrl+S or Cmd+S: Save workspace to vault
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveVaultItem(listing, captions, hashtags, storyboardScenes);
        setVaultItemsList(getVaultItems());
        setSaveToast(true);
        setTimeout(() => setSaveToast(false), 3000);
      }
      // Tab Navigation (Alt+1, Alt+2, Alt+3, Alt+4)
      else if (e.altKey && e.key === '1') {
        e.preventDefault();
        setActiveTab('input');
      } else if (e.altKey && e.key === '2') {
        e.preventDefault();
        setActiveTab('pictures');
      } else if (e.altKey && e.key === '3') {
        e.preventDefault();
        setActiveTab('video');
      } else if (e.altKey && e.key === '4') {
        e.preventDefault();
        setActiveTab('captions');
      }
      // Shortcuts modal help (? or Ctrl+/)
      else if (e.key === '?' || ((e.ctrlKey || e.metaKey) && e.key === '/')) {
        e.preventDefault();
        setIsShortcutsModalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [listing, captions, hashtags, storyboardScenes, handleGenerateAll]);

  // Load Preset Property Listing
  const handleLoadPreset = (presetId: string) => {
    const preset = PRESET_LISTINGS.find((p) => p.id === presetId);
    if (preset) {
      setListing(preset);
      const generated = generateLocalMarketingContent(preset);
      setCaptions(generated.captions);
      setHashtags(generated.hashtags);
      setStoryboardScenes(generated.videoStoryboard.scenes);
      setHasGeneratedAssets(true);
    }
  };

  // Restore full listing + generated assets from Vault
  const handleLoadVaultHistory = (item: VaultItem) => {
    setListing((prev) => ({
      ...prev,
      headline: item.headline,
      price: item.price,
      location: item.location,
      propertyType: item.propertyType,
      bedrooms: item.bedrooms,
      itemCode: item.itemCode,
      description: item.description,
      developerCredit: item.developerCredit,
      photos: item.photos,
      tone: item.lastTone
    }));

    if (item.captions) setCaptions(item.captions);
    if (item.hashtags) setHashtags(item.hashtags);
    if (item.storyboardScenes) setStoryboardScenes(item.storyboardScenes);
    setHasGeneratedAssets(true);
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f3f4f6_100%)] text-slate-900 flex flex-col font-sans relative selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      {/* Save Keyboard Shortcut Toast Notification */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-slate-100 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold border border-slate-800 animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Workspace Property Saved to Vault! (Ctrl+S)</span>
        </div>
      )}

      {/* Top Header */}
      <Header
        onLoadPreset={handleLoadPreset}
        isAiGenerating={isAiGenerating}
        lastSavedTime={lastSavedTime}
        onOpenApiSettings={() => setIsApiSettingsOpen(true)}
        onOpenBulkExport={() => setIsBulkExportOpen(true)}
        onOpenAndroidModal={() => setIsAndroidModalOpen(true)}
        onOpenShortcutsModal={() => setIsShortcutsModalOpen(true)}
        onOpenDirectPublisher={() => setIsDirectPublisherOpen(true)}
        onOpenBrandAssets={() => setIsBrandModalOpen(true)}
        onOpenCollaborativeRoom={() => setIsCollaborativeRoomOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row w-full max-w-[1600px] mx-auto">
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          hasGeneratedAssets={hasGeneratedAssets}
          onOpenBrandAssets={() => setIsBrandModalOpen(true)}
        />

        {/* Content Workspace */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-transparent">
          <div className="mb-5 rounded-[28px] border border-slate-200/80 bg-white/90 p-4 md:p-6 shadow-[0_20px_60px_rgba(15,23,42,0.05)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Mission Control
                </div>
                <div>
                  <h2 className="font-heading text-2xl font-semibold text-slate-900">
                    {listing.headline || 'Create your next property campaign'}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{workflowLabel}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveTab('input')}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Review Brief
                </button>
                <button
                  onClick={() => handleGenerateAll(false)}
                  className="rounded-full bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Generate Assets
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Workflow progress</span>
                <span className="font-semibold text-slate-900">{workflowProgress}%</span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-slate-200">
                <div className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-sky-500" style={{ width: `${workflowProgress}%` }} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span className="rounded-full bg-white px-3 py-1 border border-slate-200">Next: {nextAction}</span>
                <span className="rounded-full bg-white px-3 py-1 border border-slate-200">Status: {hasGeneratedAssets ? 'Ready to publish' : 'Preparing assets'}</span>
              </div>
            </div>
          </div>

          <AiMarketingDirectorBar
            listing={listing}
            onUpdateListing={(updates) => setListing((prev) => ({ ...prev, ...updates }))}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenPublisher={() => setIsDirectPublisherOpen(true)}
            onGenerateContent={() => handleGenerateAll(false)}
            isAiGenerating={isAiGenerating}
          />

          <MobileQuickShareDock
            captions={captions}
            headline={listing.headline}
            onOpenAppInstaller={() => setIsAndroidModalOpen(true)}
          />

          {activeTab === 'input' && (
            <ModulePropertyInput
              listing={listing}
              setListing={setListing}
              onGenerate={handleGenerateAll}
              isAiGenerating={isAiGenerating}
              onLoadVaultHistory={handleLoadVaultHistory}
            />
          )}

          {activeTab === 'pictures' && <ModulePictureGenerator listing={listing} />}

          {activeTab === 'video' && (
            <ModuleVideoGenerator
              listing={listing}
              storyboardScenes={storyboardScenes}
              setStoryboardScenes={setStoryboardScenes}
              onRefreshContent={() => handleGenerateAll(true)}
              isAiGenerating={isAiGenerating}
            />
          )}

          {activeTab === 'captions' && (
            <ModuleCaptionSuite
              captions={captions}
              hashtags={hashtags}
              listing={listing}
              onRefreshContent={() => handleGenerateAll(true)}
              isAiGenerating={isAiGenerating}
            />
          )}

          {activeTab === 'analytics' && (
            <ModuleAnalytics listing={listing} hashtags={hashtags} />
          )}

          {activeTab === 'calendar' && (
            <ModuleContentCalendar
              listing={listing}
              onOpenPublisherModal={() => setIsDirectPublisherOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <BrandAssetsModal
        isOpen={isBrandModalOpen}
        onClose={() => setIsBrandModalOpen(false)}
      />

      <ApiSettingsModal
        isOpen={isApiSettingsOpen}
        onClose={() => setIsApiSettingsOpen(false)}
      />

      <BulkExportModal
        isOpen={isBulkExportOpen}
        onClose={() => setIsBulkExportOpen(false)}
        vaultItems={vaultItemsList}
      />

      <AndroidApkModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />

      <SocialDirectPublisherModal
        isOpen={isDirectPublisherOpen}
        onClose={() => setIsDirectPublisherOpen(false)}
        listing={listing}
        captions={captions}
        hashtags={hashtags}
      />

      <CollaborativeShareRoomModal
        isOpen={isCollaborativeRoomOpen}
        onClose={() => setIsCollaborativeRoomOpen(false)}
        listing={listing}
      />
    </div>
  );
}
