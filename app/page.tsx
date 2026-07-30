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

  // Initialize generated marketing assets
  const initialGenerated = generateLocalMarketingContent(listing);
  const [captions, setCaptions] = useState<PlatformCaptions>(initialGenerated.captions);
  const [hashtags, setHashtags] = useState<string[]>(initialGenerated.hashtags);
  const [storyboardScenes, setStoryboardScenes] = useState<StoryboardScene[]>(
    initialGenerated.videoStoryboard.scenes
  );
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Save changes to LocalStorage with real-time saving status
  useEffect(() => {
    setIsSaving(true);
    const saveTimer = setTimeout(() => {
      try {
        localStorage.setItem('vanniejay_listing', JSON.stringify(listing));
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLastSavedTime(timeStr);
      } catch (e) {
        console.warn('Could not save to localStorage:', e);
      } finally {
        setIsSaving(false);
      }
    }, 400);

    return () => clearTimeout(saveTimer);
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans relative selection:bg-indigo-500 selection:text-white transition-colors duration-200">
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
        isSaving={isSaving}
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
        <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950">
          {/* Proactive AI Marketing Director Intelligence Bar */}
          <AiMarketingDirectorBar
            listing={listing}
            onUpdateListing={(updates) => setListing((prev) => ({ ...prev, ...updates }))}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenPublisher={() => setIsDirectPublisherOpen(true)}
            onGenerateContent={() => handleGenerateAll(false)}
            isAiGenerating={isAiGenerating}
          />

          {/* Quick Mobile Social Share Bar */}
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

          {activeTab === 'pictures' && (
            <ModulePictureGenerator listing={listing} setListing={setListing} />
          )}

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
