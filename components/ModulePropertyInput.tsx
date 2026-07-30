'use client';

import React, { useState, useRef, useEffect } from 'react';
import { PropertyListing, PropertyType, MessageTone, TargetPlatform, VaultItem, BatchQueueItem } from '@/lib/types';
import { extractFlierWithAI, generateMarketingContentWithAI } from '@/lib/ai-service';
import { createEmptyListing } from '@/lib/data-service';
import {
  INITIAL_VAULT,
  getVaultItems,
  findMatchingVaultItem,
  deleteVaultItem,
  generateFileFingerprint,
  calculateSHA256,
  getVersionsForItemCodeOrHash,
  formatDateString,
  saveVaultItem
} from '@/lib/vault-service';

import {
  Upload,
  X,
  Sparkles,
  ArrowRight,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  FileImage,
  Check,
  AlertCircle,
  Loader2,
  Database,
  RefreshCw,
  Clock,
  History,
  Layers,
  Search,
  ChevronRight
} from 'lucide-react';

interface ModulePropertyInputProps {
  listing: PropertyListing;
  setListing: React.Dispatch<React.SetStateAction<PropertyListing>>;
  onGenerate: () => void;
  isAiGenerating: boolean;
  onLoadVaultHistory?: (item: VaultItem) => void;
}

export const ModulePropertyInput: React.FC<ModulePropertyInputProps> = ({
  listing,
  setListing,
  onGenerate,
  isAiGenerating,
  onLoadVaultHistory
}) => {
  const [isExtractingFlier, setIsExtractingFlier] = useState(false);
  const [flierError, setFlierError] = useState<string | null>(null);
  const [flierSuccess, setFlierSuccess] = useState<string | null>(null);
  const [dragOverPhotos, setDragOverPhotos] = useState(false);
  const [dragOverFlier, setDragOverFlier] = useState(false);

  // Single vs Bulk Property Edit Mode State
  const [editMode, setEditMode] = useState<'single' | 'bulk'>('single');
  const [bulkListings, setBulkListings] = useState<PropertyListing[]>([]);
  const [selectedBulkIds, setSelectedBulkIds] = useState<string[]>([]);
  const [bulkSearchQuery, setBulkSearchQuery] = useState('');
  const csvImportRef = useRef<HTMLInputElement>(null);

  // Initialize bulkListings with current listing and presets
  useEffect(() => {
    setBulkListings((prev) => {
      if (prev.length === 0) {
        return [listing, ...INITIAL_VAULT.map((v) => ({
          id: v.id,
          title: v.headline,
          headline: v.headline,
          price: v.price,
          location: v.location,
          propertyType: v.propertyType,
          bedrooms: v.bedrooms,
          itemCode: v.itemCode,
          description: v.description,
          businessName: 'VannieJay Marketing',
          developerCredit: v.developerCredit,
          photos: v.photos || [],
          tone: 'Premium & Aspirational' as MessageTone,
          targetPlatform: 'All Platforms' as TargetPlatform,
          showPrice: true
        }))];
      }
      return prev;
    });
  }, [listing]);

  // Batch Upload Processing Utility State
  const [uploadMode, setUploadMode] = useState<'single' | 'batch'>('single');
  const [batchQueue, setBatchQueue] = useState<BatchQueueItem[]>([]);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number }>({ current: 0, total: 0 });
  const batchInputRef = useRef<HTMLInputElement>(null);

  // Vault and Deduplication State
  const [vaultItems, setVaultItems] = useState<VaultItem[]>(INITIAL_VAULT);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [vaultSearchQuery, setVaultSearchQuery] = useState('');
  const [vaultFilter, setVaultFilter] = useState<'all' | 'original' | 'repurposed'>('all');
  const [dismissedAlertId, setDismissedAlertId] = useState<string | null>(null);
  const [repurposeModeItem, setRepurposeModeItem] = useState<VaultItem | null>(null);

  // Batch Upload Handlers
  const handleBatchFilesSelect = (files: FileList | File[]) => {
    const newItems: BatchQueueItem[] = [];
    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        newItems.push({
          id: `batch-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          file,
          fileName: file.name,
          previewUrl: URL.createObjectURL(file),
          status: 'queued',
          progressMessage: 'Queued for individual extraction & auto-saving'
        });
      }
    });

    if (newItems.length > 0) {
      setBatchQueue((prev) => [...prev, ...newItems]);
      setUploadMode('batch');
      setFlierSuccess(`Added ${newItems.length} eFliers to batch processing queue!`);
      setTimeout(() => setFlierSuccess(null), 3000);
    }
  };

  const handleRunBatchQueue = async () => {
    if (batchQueue.length === 0 || isBatchProcessing) return;
    setIsBatchProcessing(true);

    const updatedQueue = [...batchQueue];

    for (let i = 0; i < updatedQueue.length; i++) {
      const item = updatedQueue[i];
      if (item.status === 'completed') continue;

      setBatchProgress({ current: i + 1, total: updatedQueue.length });
      item.status = 'processing';
      item.progressMessage = 'Calculating SHA256 & checking fingerprint...';
      setBatchQueue([...updatedQueue]);

      try {
        const fileHash = await calculateSHA256(item.file);
        const fileFingerprint = generateFileFingerprint(item.file);

        item.progressMessage = 'Analyzing eFlier image with Gemini Vision...';
        setBatchQueue([...updatedQueue]);

        const base64Image = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(item.file);
        });

        // Gemini Vision Extraction
        const extracted = await extractFlierWithAI(base64Image, item.fileName);
        item.extractedData = extracted;

        item.progressMessage = 'Generating social captions & storyboards...';
        setBatchQueue([...updatedQueue]);

        const batchListing: PropertyListing = {
          id: `listing-${item.id}`,
          title: extracted.headline || item.fileName,
          description: `Extracted listing for ${extracted.headline || item.fileName}. ${extracted.propertyType} in ${extracted.location || 'Nigeria'}.`,
          price: extracted.price || '₦50,000,000',
          location: extracted.location || 'Lagos Corridor, Nigeria',
          propertyType: extracted.propertyType || 'Duplex',
          bedrooms: extracted.bedrooms || '4 Bedrooms',
          itemCode: extracted.itemCode || `VJ-BATCH-${i + 1}`,
          headline: extracted.headline || `Prime ${extracted.propertyType} Property Listing`,
          businessName: listing.businessName || 'VannieJay Business Services',
          developerCredit: listing.developerCredit || 'VannieJay Network',
          tone: listing.tone || 'Premium & Aspirational',
          targetPlatform: 'All Platforms',
          showPrice: true,
          photos: [base64Image, ...listing.photos.slice(0, 3)],
          extractionNote: extracted.extractionNote
        };

        const generatedAssets = await generateMarketingContentWithAI(batchListing);

        item.progressMessage = 'Auto-saving to Vault...';
        setBatchQueue([...updatedQueue]);

        const savedItem = saveVaultItem(
          batchListing,
          generatedAssets.captions,
          generatedAssets.hashtags,
          generatedAssets.videoStoryboard?.scenes,
          {
            fileFingerprint,
            fileHash,
            variantType: 'Original'
          }
        );

        item.vaultItemId = savedItem.id;
        item.status = 'completed';
        item.progressMessage = `Saved to Vault! Ref: ${savedItem.itemCode || savedItem.id}`;
        setBatchQueue([...updatedQueue]);

        // Refresh Vault
        const freshVault = getVaultItems();
        setVaultItems(freshVault);
      } catch (err) {
        console.error(`Batch processing error for ${item.fileName}:`, err);
        item.status = 'error';
        item.progressMessage = 'Extraction error. Retry batch.';
        item.error = String(err);
        setBatchQueue([...updatedQueue]);
      }
    }

    setIsBatchProcessing(false);
  };

  const handleLoadBatchItemToWorkspace = (item: BatchQueueItem) => {
    if (!item.extractedData) return;
    const data = item.extractedData;
    setListing((prev) => ({
      ...prev,
      headline: data.headline || prev.headline,
      price: data.price !== null ? data.price : prev.price,
      location: data.location !== null ? data.location : prev.location,
      propertyType: data.propertyType || prev.propertyType,
      bedrooms: data.bedrooms !== null ? data.bedrooms : prev.bedrooms,
      itemCode: data.itemCode !== null ? data.itemCode : prev.itemCode,
      extractionNote: data.extractionNote
    }));
    setFlierSuccess(`Loaded "${data.headline}" into active property workspace!`);
    setTimeout(() => setFlierSuccess(null), 3500);
  };

  // Bulk Property Editing Helpers
  const handleUpdateBulkItem = (id: string, field: keyof PropertyListing, value: any) => {
    setBulkListings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
    if (listing.id === id) {
      setListing((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleAddBulkRow = () => {
    const newItem = createEmptyListing();
    setBulkListings((prev) => [newItem, ...prev]);
    setFlierSuccess('Added new empty property row to bulk editor!');
    setTimeout(() => setFlierSuccess(null), 2500);
  };

  const handleDeleteBulkItem = (id: string) => {
    setBulkListings((prev) => prev.filter((item) => item.id !== id));
    setSelectedBulkIds((prev) => prev.filter((i) => i !== id));
  };

  const handleToggleSelectBulk = (id: string) => {
    setSelectedBulkIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllBulk = () => {
    if (selectedBulkIds.length === bulkListings.length) {
      setSelectedBulkIds([]);
    } else {
      setSelectedBulkIds(bulkListings.map((b) => b.id));
    }
  };

  const handleSetActiveFromBulk = (item: PropertyListing) => {
    setListing(item);
    setEditMode('single');
    setFlierSuccess(`"${item.headline || item.title}" loaded as active workspace property!`);
    setTimeout(() => setFlierSuccess(null), 3000);
  };

  const handleExportBulkCSV = () => {
    const headers = ['ID', 'Headline', 'Price', 'Location', 'PropertyType', 'Bedrooms', 'ItemCode', 'Developer'];
    const rows = bulkListings.map((item) => [
      item.id,
      `"${(item.headline || '').replace(/"/g, '""')}"`,
      `"${(item.price || '').replace(/"/g, '""')}"`,
      `"${(item.location || '').replace(/"/g, '""')}"`,
      `"${(item.propertyType || '').replace(/"/g, '""')}"`,
      `"${(item.bedrooms || '').replace(/"/g, '""')}"`,
      `"${(item.itemCode || '').replace(/"/g, '""')}"`,
      `"${(item.developerCredit || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `VannieJay_Bulk_Listings_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportBulkCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').filter((l) => l.trim().length > 0);
        if (lines.length < 2) return;

        const newListings: PropertyListing[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          if (cols.length >= 2) {
            newListings.push({
              id: cols[0] || `csv-${Date.now()}-${i}`,
              title: cols[1] || 'CSV Listing',
              headline: cols[1] || 'CSV Listing',
              price: cols[2] || '',
              location: cols[3] || '',
              propertyType: (cols[4] as PropertyType) || 'Apartment',
              bedrooms: cols[5] || '3-Bedroom',
              itemCode: cols[6] || `CSV-${i}`,
              description: '',
              businessName: 'VannieJay Marketing',
              developerCredit: cols[7] || '',
              photos: [],
              tone: 'Premium & Aspirational',
              targetPlatform: 'All Platforms',
              showPrice: true
            });
          }
        }

        if (newListings.length > 0) {
          setBulkListings((prev) => [...newListings, ...prev]);
          setFlierSuccess(`Imported ${newListings.length} property listings from CSV!`);
          setTimeout(() => setFlierSuccess(null), 3000);
        }
      } catch (err) {
        setFlierError('Error parsing CSV file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleRemoveBatchItem = (id: string) => {
    setBatchQueue((prev) => prev.filter((item) => item.id !== id));
  };


  // Sync vault items from localStorage after initial hydration
  useEffect(() => {
    const loaded = getVaultItems();
    if (loaded) {
      setTimeout(() => setVaultItems(loaded), 0);
    }
  }, []);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const flierInputRef = useRef<HTMLInputElement>(null);

  // Compute matching duplicate item from vault without setState in effect
  const detectedDuplicate = React.useMemo(() => {
    if (!listing.itemCode && !listing.headline) return null;
    const match = findMatchingVaultItem(listing.itemCode, listing.headline);
    if (match && match.id === dismissedAlertId) return null;
    return match;
  }, [listing.itemCode, listing.headline, dismissedAlertId]);

  // Available versions for the current active property listing
  const availableVersions = React.useMemo(() => {
    if (!listing.itemCode && !listing.headline) return [];
    return getVersionsForItemCodeOrHash(listing.itemCode, null, listing.headline, vaultItems);
  }, [listing.itemCode, listing.headline, vaultItems]);

  // Handle property description change
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setListing((prev) => ({ ...prev, description: e.target.value }));
  };

  const handleClearDescription = () => {
    setListing((prev) => ({ ...prev, description: '' }));
  };

  // Handle Photo Uploads
  const handlePhotoFiles = (files: FileList | File[]) => {
    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            setListing((prev) => ({
              ...prev,
              photos: [...prev.photos, e.target!.result as string]
            }));
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleRemovePhoto = (index: number) => {
    setListing((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  const handleMovePhoto = (index: number, direction: 'up' | 'down') => {
    const newPhotos = [...listing.photos];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newPhotos.length) {
      const temp = newPhotos[index];
      newPhotos[index] = newPhotos[targetIndex];
      newPhotos[targetIndex] = temp;
      setListing((prev) => ({ ...prev, photos: newPhotos }));
    }
  };

  // Handle eFlier upload, SHA-256 Deduplication Check & Gemini Extraction
  const handleFlierUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setFlierError('Please upload a valid PNG or JPG eFlier image.');
      return;
    }

    setIsExtractingFlier(true);
    setFlierError(null);
    setFlierSuccess(null);

    try {
      const fileFingerprint = generateFileFingerprint(file);
      const fileHash = await calculateSHA256(file);

      const hashMatch = findMatchingVaultItem(null, null, fileFingerprint, fileHash);

      if (hashMatch) {
        // Exact SHA-256 hash or file fingerprint duplicate detected!
        setDismissedAlertId(null);
        setRepurposeModeItem(hashMatch);
        setListing((prev) => ({
          ...prev,
          price: hashMatch.price || prev.price,
          location: hashMatch.location || prev.location,
          propertyType: hashMatch.propertyType || prev.propertyType,
          bedrooms: hashMatch.bedrooms || prev.bedrooms,
          itemCode: hashMatch.itemCode || prev.itemCode,
          headline: hashMatch.headline || prev.headline,
          description: hashMatch.description || prev.description,
          developerCredit: hashMatch.developerCredit || prev.developerCredit,
          photos: hashMatch.photos.length > 0 ? hashMatch.photos : prev.photos
        }));

        setFlierSuccess(
          `SHA-256 Fingerprint match found in Vault! Reused photos & listing parameters (v${
            hashMatch.version || 1
          } ${hashMatch.variantType || 'Original'}). You can reuse or create a new version.`
        );
        setIsExtractingFlier(false);
        return;
      }

      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        if (base64) {
          try {
            const extracted = await extractFlierWithAI(base64, file.name);

            // Check if extracted item code or headline matches past vault
            const match = findMatchingVaultItem(extracted.itemCode, extracted.headline, fileFingerprint, fileHash);

            if (match) {
              setDismissedAlertId(null);
              setRepurposeModeItem(match);
              setFlierSuccess(
                `Matched existing listing in Vault (Ref: ${match.itemCode || match.headline})! Loaded previous specs and media.`
              );
            } else {
              setFlierSuccess('eFlier parameters extracted successfully! Values updated in the form below.');
            }

            setListing((prev) => ({
              ...prev,
              price: extracted.price !== null ? extracted.price : prev.price,
              location: extracted.location !== null ? extracted.location : prev.location,
              propertyType: extracted.propertyType || prev.propertyType,
              bedrooms: extracted.bedrooms !== null ? extracted.bedrooms : prev.bedrooms,
              itemCode: extracted.itemCode !== null ? extracted.itemCode : prev.itemCode,
              headline: extracted.headline || prev.headline,
              extractionNote: extracted.extractionNote
            }));
          } catch (err) {
            setFlierError('Could not process eFlier. Please fill in details manually.');
          } finally {
            setIsExtractingFlier(false);
          }
        }
      };
      reader.readAsDataURL(file);
    } catch (e) {
      console.error('Error during file fingerprinting:', e);
      setIsExtractingFlier(false);
    }
  };

  // Load an item from vault to repurpose copy
  const handleSelectVaultItemForRepurpose = (item: VaultItem) => {
    setRepurposeModeItem(item);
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
      photos: item.photos
    }));
    setIsVaultOpen(false);
  };

  // Restore previous full history
  const handleRestoreFullVaultItem = (item: VaultItem) => {
    handleSelectVaultItemForRepurpose(item);
    if (onLoadVaultHistory) {
      onLoadVaultHistory(item);
    }
  };

  // Delete vault item
  const handleDeleteVaultItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteVaultItem(id);
    setVaultItems(updated);
    if (repurposeModeItem?.id === id) setRepurposeModeItem(null);
  };

  const filteredVaultItems = vaultItems.filter((item) => {
    const q = vaultSearchQuery.toLowerCase();
    const matchesSearch =
      item.headline.toLowerCase().includes(q) ||
      (item.itemCode && item.itemCode.toLowerCase().includes(q)) ||
      (item.location && item.location.toLowerCase().includes(q)) ||
      item.developerCredit.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    const variant = item.variantType || 'Original';
    if (vaultFilter === 'original' && variant !== 'Original') return false;
    if (vaultFilter === 'repurposed' && variant !== 'Repurposed') return false;

    return true;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Hidden File Input for CSV Import */}
      <input
        type="file"
        ref={csvImportRef}
        onChange={handleImportBulkCSV}
        accept=".csv"
        className="hidden"
      />

      {/* Mode Switcher Banner: Single Property Edit vs Bulk Property Edit */}
      <div className="bg-[#0A2540] dark:bg-slate-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <span>Listing Workflow Mode</span>
              <span className="text-[10px] font-mono bg-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/40">
                {editMode === 'bulk' ? 'Multi-Listing Dashboard' : 'Single Listing Editor'}
              </span>
            </h3>
            <p className="text-xs text-slate-300">
              Toggle between Single Property Edit mode and Bulk Property Edit Dashboard to manage multi-listing portfolios.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl shrink-0 border border-slate-700">
          <button
            type="button"
            onClick={() => setEditMode('single')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              editMode === 'single'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            Single Property Edit
          </button>
          <button
            type="button"
            onClick={() => setEditMode('bulk')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              editMode === 'bulk'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            <span>Bulk Property Edit</span>
            <span className="bg-indigo-400/30 text-indigo-200 text-[10px] font-mono px-1.5 py-0.2 rounded-full">
              {bulkListings.length}
            </span>
          </button>
        </div>
      </div>

      {/* Bulk Property Edit Dashboard View */}
      {editMode === 'bulk' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-500" />
                <span>Bulk Property Portfolio Editor</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage, inline-edit, import CSVs, and batch-process AI marketing assets for multiple real estate listings simultaneously.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAddBulkRow}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add Listing Row</span>
              </button>

              <button
                type="button"
                onClick={() => csvImportRef.current?.click()}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-medium text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer border border-slate-200 dark:border-slate-700"
              >
                <Upload className="w-3.5 h-3.5 text-indigo-500" />
                <span>Import CSV</span>
              </button>

              <button
                type="button"
                onClick={handleExportBulkCSV}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-medium text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer border border-slate-200 dark:border-slate-700"
              >
                <Database className="w-3.5 h-3.5 text-emerald-500" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Bulk Search & Multi-Select Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bulkSearchQuery}
                onChange={(e) => setBulkSearchQuery(e.target.value)}
                placeholder="Search bulk listings..."
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 pl-9 pr-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={handleSelectAllBulk}
                className="text-slate-600 dark:text-slate-300 font-semibold hover:underline cursor-pointer"
              >
                {selectedBulkIds.length === bulkListings.length ? 'Deselect All' : 'Select All'}
              </button>
              {selectedBulkIds.length > 0 && (
                <span className="bg-indigo-500/10 text-indigo-500 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                  {selectedBulkIds.length} Selected
                </span>
              )}
            </div>
          </div>

          {/* Bulk Table View */}
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedBulkIds.length === bulkListings.length && bulkListings.length > 0}
                      onChange={handleSelectAllBulk}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                  </th>
                  <th className="p-3">Item Code</th>
                  <th className="p-3 min-w-[220px]">Headline / Property Title</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Bedrooms</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {bulkListings
                  .filter((b) =>
                    (b.headline || '').toLowerCase().includes(bulkSearchQuery.toLowerCase()) ||
                    (b.location || '').toLowerCase().includes(bulkSearchQuery.toLowerCase()) ||
                    (b.itemCode || '').toLowerCase().includes(bulkSearchQuery.toLowerCase())
                  )
                  .map((item) => {
                    const isSelected = selectedBulkIds.includes(item.id);
                    const isActive = listing.id === item.id;

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isActive
                            ? 'bg-indigo-500/10 dark:bg-indigo-950/30'
                            : isSelected
                            ? 'bg-slate-50 dark:bg-slate-800/40'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                        }`}
                      >
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelectBulk(item.id)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          />
                        </td>
                        <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          <input
                            type="text"
                            value={item.itemCode || ''}
                            onChange={(e) => handleUpdateBulkItem(item.id, 'itemCode', e.target.value)}
                            className="w-20 bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-500 rounded px-1.5 py-0.5 font-mono"
                          />
                        </td>
                        <td className="p-3 font-bold text-slate-900 dark:text-slate-100">
                          <input
                            type="text"
                            value={item.headline || ''}
                            onChange={(e) => handleUpdateBulkItem(item.id, 'headline', e.target.value)}
                            className="w-full bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-500 rounded px-1.5 py-0.5 font-medium"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={item.price || ''}
                            onChange={(e) => handleUpdateBulkItem(item.id, 'price', e.target.value)}
                            className="w-28 bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-500 rounded px-1.5 py-0.5"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={item.location || ''}
                            onChange={(e) => handleUpdateBulkItem(item.id, 'location', e.target.value)}
                            className="w-32 bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-500 rounded px-1.5 py-0.5"
                          />
                        </td>
                        <td className="p-3">
                          <select
                            value={item.propertyType || 'Apartment'}
                            onChange={(e) => handleUpdateBulkItem(item.id, 'propertyType', e.target.value)}
                            className="bg-transparent border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs"
                          >
                            <option value="Apartment">Apartment</option>
                            <option value="Duplex">Duplex</option>
                            <option value="Villa">Villa</option>
                            <option value="Terrace">Terrace</option>
                            <option value="Commercial">Commercial</option>
                            <option value="Land">Land</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={item.bedrooms || ''}
                            onChange={(e) => handleUpdateBulkItem(item.id, 'bedrooms', e.target.value)}
                            className="w-24 bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-500 rounded px-1.5 py-0.5"
                          />
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSetActiveFromBulk(item)}
                              className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                                isActive
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                              }`}
                            >
                              {isActive ? 'Active Workspace' : 'Load Active'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteBulkItem(item.id)}
                              className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Delete Listing Row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          {/* Single Property Editor View */}
          {/* Intro Header + Vault Drawer Trigger */}
          <div className="bg-[#F5F5F5] border border-[#D9D9D9] p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-bold text-[#111111] flex items-center gap-2">
            <FileImage className="w-5 h-5 text-[#0A2540]" />
            Property Details & Asset Configuration
          </h2>
          <p className="text-sm text-[#6B6B6B] leading-relaxed">
            Provide property text, upload eFliers for instant AI extraction, or browse your eFlier Vault to repurpose previous listing assets with new copy tones.
          </p>
        </div>

        {/* Vault Library + New Blank Campaign Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              if (confirm('Start a new blank property campaign?')) {
                setListing(createEmptyListing());
              }
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Blank Campaign</span>
          </button>
          <button
            onClick={() => setIsVaultOpen(true)}
            className="bg-white hover:bg-[#FAFAFA] text-[#0A2540] border border-[#D9D9D9] font-medium text-xs px-4 py-2.5 rounded-xl shadow-2xs flex items-center gap-2 transition-all cursor-pointer"
          >
            <Database className="w-4 h-4 text-[#0A2540]" />
            <span>Saved eFlier Vault</span>
            <span className="bg-[#0A2540] text-white text-[10px] font-bold px-2 py-0.5 rounded-full" suppressHydrationWarning>
              {vaultItems.length}
            </span>
          </button>
        </div>
      </div>

      {/* Property Versions Switcher Bar (If multiple versions exist in Vault) */}
      {availableVersions.length > 0 && (
        <div className="bg-[#FAF9F5] border border-[#E5E0D8] p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#0A2540] text-white rounded-xl">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-heading text-xs font-bold text-[#111111] flex items-center gap-2">
                Property Version History
                <span className="bg-[#0A2540] text-white text-[10px] px-2 py-0.5 rounded-full font-bold" suppressHydrationWarning>
                  {availableVersions.length} {availableVersions.length === 1 ? 'Version' : 'Versions'}
                </span>
              </h4>
              <p className="text-[11px] text-[#6B6B6B]">
                Select between previously generated versions of this eFlier listing to inspect copy or restore assets.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
              <select
                onChange={(e) => {
                  const selected = availableVersions.find((v) => v.id === e.target.value);
                  if (selected) {
                    handleRestoreFullVaultItem(selected);
                  }
                }}
                value={
                  availableVersions.find(
                    (v) =>
                      v.headline === listing.headline &&
                      (v.itemCode === listing.itemCode || (!v.itemCode && !listing.itemCode))
                  )?.id || availableVersions[0]?.id
                }
                className="bg-white border border-[#D9D9D9] text-[#111111] text-xs font-medium py-2 px-3 rounded-xl focus:outline-none focus:border-[#0A2540] cursor-pointer shadow-2xs"
                suppressHydrationWarning
              >
                {availableVersions.map((ver) => (
                  <option key={ver.id} value={ver.id} suppressHydrationWarning>
                    v{ver.version || 1} • {ver.variantType || 'Original'} ({ver.lastTone}) –{' '}
                    {formatDateString(ver.processedAt)}
                  </option>
                ))}
              </select>
          </div>
        </div>
      )}

      {/* Duplicate Recognition & Repurpose Alert Banner */}
      {detectedDuplicate && (
        <div className="bg-[#F0F7FF] border-2 border-[#0A2540] p-5 rounded-2xl shadow-xs space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-[#0A2540] text-white rounded-xl">
                <RefreshCw className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h4 className="font-heading text-sm font-bold text-[#0A2540] flex items-center gap-2">
                  Previous eFlier / Listing Recognized in Vault
                  {detectedDuplicate.itemCode && (
                    <span className="bg-[#0A2540] text-white text-[10px] font-mono px-2 py-0.5 rounded">
                      Ref: {detectedDuplicate.itemCode}
                    </span>
                  )}
                </h4>
                <p className="text-xs text-[#4A5568]">
                  Processed on {formatDateString(detectedDuplicate.processedAt)} with tone &ldquo;
                  {detectedDuplicate.lastTone}&rdquo;.
                </p>
              </div>
            </div>

            <button
              onClick={() => setDismissedAlertId(detectedDuplicate.id)}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white/80 border border-[#D9D9D9] p-3 rounded-xl text-xs text-[#111111] space-y-1">
            <p className="font-semibold text-[#0A2540]">
              💡 Effort Saved: Media photos and property parameters reused automatically!
            </p>
            <p className="text-[#6B6B6B]">
              You can repurpose this exact same property product by selecting a new marketing tone below to generate fresh social media copy and video storyboards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => {
                setRepurposeModeItem(detectedDuplicate);
                setListing((prev) => ({
                  ...prev,
                  headline: detectedDuplicate.headline,
                  price: detectedDuplicate.price,
                  location: detectedDuplicate.location,
                  propertyType: detectedDuplicate.propertyType,
                  bedrooms: detectedDuplicate.bedrooms,
                  itemCode: detectedDuplicate.itemCode,
                  description: detectedDuplicate.description,
                  developerCredit: detectedDuplicate.developerCredit,
                  photos: detectedDuplicate.photos
                }));
              }}
              className="bg-[#0A2540] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs hover:bg-[#071c30] transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Repurpose & Rewrite Copy (New Angle)</span>
            </button>

            {detectedDuplicate.captions && (
              <button
                onClick={() => handleRestoreFullVaultItem(detectedDuplicate)}
                className="bg-white text-[#111111] border border-[#D9D9D9] text-xs font-medium px-4 py-2 rounded-xl flex items-center gap-1.5 hover:bg-gray-50 transition-all cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-[#0A2540]" />
                <span>Load Saved Captions & Storyboard As-Is</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Active Repurpose Mode Badge */}
      {repurposeModeItem && (
        <div className="bg-emerald-50 border border-emerald-300 p-4 rounded-xl flex items-center justify-between text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-700" />
            <span>
              <strong>Repurposing Active:</strong> Reusing listing media for &ldquo;
              {repurposeModeItem.headline}&rdquo;. Choose a new marketing tone below to spin fresh content!
            </span>
          </div>
          <button
            onClick={() => setRepurposeModeItem(null)}
            className="text-emerald-700 hover:text-emerald-900 font-bold underline cursor-pointer"
          >
            Clear Repurpose Link
          </button>
        </div>
      )}

      {/* Section 1: eFlier AI Extractor & Batch Processing Utility */}
      <div className="bg-white border border-[#D9D9D9] p-6 rounded-2xl shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D9D9D9] pb-4">
          <div>
            <h3 className="font-heading text-base font-bold text-[#111111] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0A2540]" />
              Upload eFlier (Gemini Vision AI Extraction)
            </h3>
            <p className="text-xs text-[#6B6B6B]">
              Extract property parameters automatically or process multiple fliers in batch mode.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center bg-[#F5F5F5] p-1 rounded-xl border border-[#D9D9D9] shrink-0">
            <button
              onClick={() => setUploadMode('single')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                uploadMode === 'single'
                  ? 'bg-white text-[#0A2540] shadow-xs'
                  : 'text-[#6B6B6B] hover:text-[#111111]'
              }`}
            >
              Single eFlier
            </button>
            <button
              onClick={() => setUploadMode('batch')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                uploadMode === 'batch'
                  ? 'bg-[#0A2540] text-white shadow-xs'
                  : 'text-[#6B6B6B] hover:text-[#111111]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Batch Queue ({batchQueue.length})</span>
            </button>
          </div>
        </div>

        {/* SINGLE EFLIER UPLOAD MODE */}
        {uploadMode === 'single' ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverFlier(true);
            }}
            onDragLeave={() => setDragOverFlier(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverFlier(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFlierUpload(e.dataTransfer.files[0]);
              }
            }}
            onClick={() => flierInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
              dragOverFlier
                ? 'border-[#0A2540] bg-[#F5F5F5]'
                : 'border-[#D9D9D9] hover:border-[#0A2540] bg-[#FAFAFA]'
            }`}
          >
            <input
              type="file"
              ref={flierInputRef}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFlierUpload(e.target.files[0]);
                }
              }}
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
            />

            {isExtractingFlier ? (
              <div className="flex flex-col items-center justify-center py-4 space-y-2">
                <Loader2 className="w-8 h-8 text-[#0A2540] animate-spin" />
                <p className="text-sm font-medium text-[#111111]">
                  Analyzing eFlier image with Gemini Vision...
                </p>
                <p className="text-xs text-[#6B6B6B]">
                  Extracting item code, price, location, and checking vault history...
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-2">
                <Upload className="w-7 h-7 text-[#0A2540]" />
                <p className="text-sm font-medium text-[#111111]">
                  Drag & Drop eFlier image here, or <span className="text-[#0A2540] underline">browse file</span>
                </p>
                <p className="text-xs text-[#6B6B6B]">Supports PNG, JPG, or WEBP flier images</p>
              </div>
            )}
          </div>
        ) : (
          /* BATCH UPLOAD PROCESSING MODE */
          <div className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverFlier(true);
              }}
              onDragLeave={() => setDragOverFlier(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverFlier(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  handleBatchFilesSelect(e.dataTransfer.files);
                }
              }}
              onClick={() => batchInputRef.current?.click()}
              className="border-2 border-dashed border-[#0A2540]/40 rounded-xl p-5 text-center cursor-pointer hover:border-[#0A2540] bg-[#FAF9F5] transition-all"
            >
              <input
                type="file"
                ref={batchInputRef}
                multiple
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleBatchFilesSelect(e.target.files);
                  }
                }}
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center space-y-1">
                <Layers className="w-7 h-7 text-[#0A2540]" />
                <p className="text-sm font-bold text-[#111111]">
                  Drop Multiple eFliers Here for Batch Processing
                </p>
                <p className="text-xs text-[#6B6B6B]">
                  Select 2 to 10+ fliers at once to queue automated extraction & vault saving
                </p>
              </div>
            </div>

            {/* Batch Controls Bar */}
            {batchQueue.length > 0 && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 bg-[#F5F5F5] border border-[#D9D9D9] rounded-xl text-xs">
                <span className="font-semibold text-[#111111]">
                  {isBatchProcessing
                    ? `Processing ${batchProgress.current} of ${batchProgress.total} eFliers...`
                    : `${batchQueue.length} eFlier(s) in batch queue`}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setBatchQueue([])}
                    disabled={isBatchProcessing}
                    className="text-rose-600 hover:underline font-medium px-2 py-1 cursor-pointer disabled:opacity-50"
                  >
                    Clear Queue
                  </button>
                  <button
                    onClick={handleRunBatchQueue}
                    disabled={isBatchProcessing || batchQueue.every((q) => q.status === 'completed')}
                    className="bg-[#0A2540] hover:bg-[#071c30] text-white font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isBatchProcessing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Processing Batch...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Start Batch Extraction & Vault Auto-Save</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Batch Queue Cards */}
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {batchQueue.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 bg-white border border-[#D9D9D9] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.previewUrl}
                      alt={item.fileName}
                      className="w-12 h-12 rounded-lg object-cover border border-[#D9D9D9] shrink-0"
                    />
                    <div>
                      <div className="font-bold text-[#111111] flex items-center gap-2">
                        <span>
                          #{idx + 1}. {item.fileName}
                        </span>
                        {item.status === 'completed' && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-600" />
                            Completed
                          </span>
                        )}
                        {item.status === 'processing' && (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin text-amber-600" />
                            Processing
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#6B6B6B] mt-0.5">{item.progressMessage}</p>
                      {item.extractedData?.headline && (
                        <p className="text-[11px] font-semibold text-[#0A2540] mt-0.5">
                          Extracted: {item.extractedData.headline} ({item.extractedData.price || 'No Price'})
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {item.status === 'completed' && item.extractedData && (
                      <button
                        onClick={() => handleLoadBatchItemToWorkspace(item)}
                        className="bg-[#0A2540]/10 hover:bg-[#0A2540]/20 text-[#0A2540] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span>Load into Workspace</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleRemoveBatchItem(item.id)}
                      disabled={isBatchProcessing}
                      className="p-1.5 text-[#6B6B6B] hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


        {flierSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{flierSuccess}</span>
          </div>
        )}

        {flierError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{flierError}</span>
          </div>
        )}
      </div>

      {/* Section 2: Property Text & Headline */}
      <div className="bg-white border border-[#D9D9D9] p-6 rounded-2xl shadow-xs space-y-5">
        <h3 className="font-heading text-base font-bold text-[#111111]">
          Primary Listing Information
        </h3>

        {/* Headline */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
            Primary Marketing Headline
          </label>
          <input
            type="text"
            value={listing.headline}
            onChange={(e) => setListing((prev) => ({ ...prev, headline: e.target.value }))}
            placeholder="e.g. Ultra-Modern 3-Bed Duplex in Prime Secured Estate"
            className="w-full px-4 py-2.5 text-sm bg-white border border-[#D9D9D9] rounded-xl focus:outline-none focus:border-[#0A2540] transition-all font-medium text-[#111111]"
          />
        </div>

        {/* Property Description */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Property Description
            </label>
            <div className="flex items-center gap-3">
              <span className="text-xs font-metadata text-[#6B6B6B]">
                {listing.description.length} chars
              </span>
              {listing.description.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearDescription}
                  className="text-xs text-[#6B6B6B] hover:text-rose-600 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            rows={5}
            value={listing.description}
            onChange={handleDescriptionChange}
            placeholder="Paste raw property details, amenities, title documents, payment plans, and location landmarks here..."
            className="w-full p-4 text-sm bg-white border border-[#D9D9D9] rounded-xl focus:outline-none focus:border-[#0A2540] transition-all text-[#111111] leading-relaxed resize-y"
          />
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Price */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Listing Price
            </label>
            <input
              type="text"
              value={listing.price || ''}
              onChange={(e) => setListing((prev) => ({ ...prev, price: e.target.value }))}
              placeholder="e.g. ₦45,000,000"
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#D9D9D9] rounded-xl font-metadata text-[#111111]"
            />
          </div>

          {/* Item Code */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Item / Ref Code
            </label>
            <input
              type="text"
              value={listing.itemCode || ''}
              onChange={(e) => setListing((prev) => ({ ...prev, itemCode: e.target.value }))}
              placeholder="e.g. MEDORF-LK-014"
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#D9D9D9] rounded-xl font-metadata text-[#111111]"
            />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Location
            </label>
            <input
              type="text"
              value={listing.location || ''}
              onChange={(e) => setListing((prev) => ({ ...prev, location: e.target.value }))}
              placeholder="e.g. Lekki Phase 1, Lagos"
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#D9D9D9] rounded-xl text-[#111111]"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Property Photos & Reel Ordering */}
      <div className="bg-white border border-[#D9D9D9] p-6 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-base font-bold text-[#111111]">
              Property Photos ({listing.photos.length})
            </h3>
            <p className="text-xs text-[#6B6B6B]">
              Upload photos. Reorder thumbnails to set the video reel scene sequence.
            </p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-xs bg-[#F5F5F5] hover:bg-[#e8e8e8] text-[#111111] font-medium px-3.5 py-2 rounded-xl border border-[#D9D9D9] flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#0A2540]" />
            Add Photos
          </button>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files && handlePhotoFiles(e.target.files)}
          multiple
          accept="image/*"
          className="hidden"
        />

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverPhotos(true);
          }}
          onDragLeave={() => setDragOverPhotos(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverPhotos(false);
            if (e.dataTransfer.files) {
              handlePhotoFiles(e.dataTransfer.files);
            }
          }}
          className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
            dragOverPhotos ? 'border-[#0A2540] bg-[#F5F5F5]' : 'border-[#D9D9D9] bg-[#FAFAFA]'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex items-center justify-center gap-2 text-xs text-[#6B6B6B]">
            <Upload className="w-4 h-4 text-[#0A2540]" />
            <span>Drag & drop multiple property photos here or click to browse</span>
          </div>
        </div>

        {/* Thumbnail Strip with reordering */}
        {listing.photos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
            {listing.photos.map((photo, index) => (
              <div
                key={index}
                className="relative group rounded-xl overflow-hidden border border-[#D9D9D9] bg-[#F5F5F5] aspect-4/3 flex flex-col justify-between p-2"
              >
                <img
                  src={photo}
                  alt={`Property photo ${index + 1}`}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                <div className="relative z-10 flex items-center justify-between w-full">
                  <span className="bg-[#0A2540] text-white text-[10px] font-metadata font-bold px-2 py-0.5 rounded-full">
                    Scene #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(index)}
                    className="p-1 bg-white/90 hover:bg-rose-600 hover:text-white text-[#111111] rounded-lg transition-colors cursor-pointer"
                    title="Delete photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="relative z-10 flex items-center justify-end gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => handleMovePhoto(index, 'up')}
                      className="p-1 bg-white/90 hover:bg-[#0A2540] hover:text-white text-[#111111] rounded-lg transition-colors cursor-pointer"
                      title="Move left/up"
                    >
                      <MoveUp className="w-3 h-3" />
                    </button>
                  )}
                  {index < listing.photos.length - 1 && (
                    <button
                      type="button"
                      onClick={() => handleMovePhoto(index, 'down')}
                      className="p-1 bg-white/90 hover:bg-[#0A2540] hover:text-white text-[#111111] rounded-lg transition-colors cursor-pointer"
                      title="Move right/down"
                    >
                      <MoveDown className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-rose-600 font-medium text-center py-2">
            No photos added yet. Add at least 1 photo for image and video generation.
          </p>
        )}
      </div>

      {/* Section 4: Configuration Form & Tone/Platform settings */}
      <div className="bg-white border border-[#D9D9D9] p-6 rounded-2xl shadow-xs space-y-5">
        <h3 className="font-heading text-base font-bold text-[#111111]">
          Brand & Strategy Parameters
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Business Name (Hardcoded) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Marketing Agency
            </label>
            <input
              type="text"
              readOnly
              value={listing.businessName}
              className="w-full px-3.5 py-2 text-sm bg-[#F5F5F5] border border-[#D9D9D9] rounded-xl font-medium text-[#6B6B6B] cursor-not-allowed"
            />
          </div>

          {/* Developer / Client Credit */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Developer / Client Credit
            </label>
            <input
              type="text"
              value={listing.developerCredit}
              onChange={(e) => setListing((prev) => ({ ...prev, developerCredit: e.target.value }))}
              placeholder="e.g. Pertinence Group / Medorf"
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#D9D9D9] rounded-xl text-[#111111]"
            />
          </div>

          {/* Property Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Property Category
            </label>
            <select
              value={listing.propertyType}
              onChange={(e) =>
                setListing((prev) => ({ ...prev, propertyType: e.target.value as PropertyType }))
              }
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#D9D9D9] rounded-xl text-[#111111]"
            >
              <option value="Duplex">Duplex</option>
              <option value="Land">Land</option>
              <option value="Building">Building</option>
              <option value="Apartment">Apartment</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>

          {/* Tone Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider flex items-center justify-between">
              <span>Marketing Tone (Copy Angle)</span>
              {repurposeModeItem && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                  Repurpose Copy Switcher
                </span>
              )}
            </label>
            <select
              value={listing.tone}
              onChange={(e) =>
                setListing((prev) => ({ ...prev, tone: e.target.value as MessageTone }))
              }
              className={`w-full px-3.5 py-2 text-sm bg-white border rounded-xl text-[#111111] transition-all ${
                repurposeModeItem ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-[#D9D9D9]'
              }`}
            >
              <option value="Premium & Aspirational">Premium & Aspirational</option>
              <option value="Investor Focused">Investor Focused</option>
              <option value="Urgent / Limited Availability">Urgent / Limited Availability</option>
              <option value="Family Friendly">Family Friendly</option>
            </select>
          </div>

          {/* Target Platforms */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Target Distribution
            </label>
            <select
              value={listing.targetPlatform}
              onChange={(e) =>
                setListing((prev) => ({ ...prev, targetPlatform: e.target.value as TargetPlatform }))
              }
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#D9D9D9] rounded-xl text-[#111111]"
            >
              <option value="All Platforms">All Platforms (1:1, 4:5, 9:16, 16:9)</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
              <option value="WhatsApp Status">WhatsApp Status</option>
            </select>
          </div>

          {/* Show / Hide Price Toggle */}
          <div className="space-y-1.5 flex flex-col justify-center">
            <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
              Price Display Toggle
            </label>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setListing((prev) => ({ ...prev, showPrice: !prev.showPrice }))}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  listing.showPrice ? 'bg-[#0A2540]' : 'bg-[#D9D9D9]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    listing.showPrice ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className="text-sm font-medium text-[#111111]">
                {listing.showPrice ? 'Show Price on Assets' : 'Hide Price (DM for Price)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action CTA */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onGenerate}
          disabled={isAiGenerating || listing.photos.length === 0}
          className="w-full bg-[#0A2540] hover:bg-[#071c30] text-white font-heading font-bold text-base py-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAiGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating Marketing Assets (Captions, Pictures, Reel)...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>
                {repurposeModeItem ? 'Repurpose & Rewrite Marketing Assets' : 'Generate Marketing Assets'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>

      {/* Vault Modal / Drawer */}
      {isVaultOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end transition-opacity">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col p-6 space-y-6 overflow-hidden">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#D9D9D9] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#0A2540] text-white rounded-xl">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#111111]">
                    Saved eFlier & Listing Vault
                  </h3>
                  <p className="text-xs text-[#6B6B6B]">
                    Select past processed eFliers to repurpose copy with a new tone or restore media assets.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsVaultOpen(false)}
                className="p-2 hover:bg-[#F5F5F5] text-[#6B6B6B] hover:text-[#111111] rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input & Filter Tabs */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#6B6B6B]" />
                <input
                  type="text"
                  value={vaultSearchQuery}
                  onChange={(e) => setVaultSearchQuery(e.target.value)}
                  placeholder="Search by Item Code, Location, Developer, or Headline..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-[#F5F5F5] border border-[#D9D9D9] rounded-xl focus:outline-none focus:border-[#0A2540] text-[#111111]"
                />
              </div>

              {/* Version Filter Pills */}
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setVaultFilter('all')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    vaultFilter === 'all'
                      ? 'bg-[#0A2540] text-white font-bold'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  All ({vaultItems.length})
                </button>
                <button
                  onClick={() => setVaultFilter('original')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    vaultFilter === 'original'
                      ? 'bg-[#0A2540] text-white font-bold'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  Originals ({vaultItems.filter((i) => (i.variantType || 'Original') === 'Original').length})
                </button>
                <button
                  onClick={() => setVaultFilter('repurposed')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    vaultFilter === 'repurposed'
                      ? 'bg-[#0A2540] text-white font-bold'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  Repurposed / Reimagined ({vaultItems.filter((i) => i.variantType === 'Repurposed').length})
                </button>
              </div>
            </div>

            {/* Vault Item Cards List */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {filteredVaultItems.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#6B6B6B] space-y-2">
                  <Database className="w-8 h-8 text-[#D9D9D9] mx-auto" />
                  <p>No eFlier entries found matching your search and filter criteria.</p>
                </div>
              ) : (
                filteredVaultItems.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#D9D9D9] hover:border-[#0A2540] p-4 rounded-2xl bg-white shadow-2xs hover:shadow-xs transition-all space-y-3"
                  >
                    {/* Item Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.variantType === 'Repurposed' ? (
                            <span className="bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <RefreshCw className="w-2.5 h-2.5" />
                              Repurposed v{item.version || 2}
                            </span>
                          ) : (
                            <span className="bg-blue-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              Original v{item.version || 1}
                            </span>
                          )}

                          {item.itemCode && (
                            <span className="bg-[#0A2540] text-white text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
                              {item.itemCode}
                            </span>
                          )}
                          <span className="bg-gray-100 text-gray-700 text-[10px] font-medium px-2 py-0.5 rounded-full">
                            {item.propertyType}
                          </span>
                          <span className="text-[10px] text-[#6B6B6B] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDateString(item.processedAt)}
                          </span>
                        </div>
                        <h4 className="font-heading font-bold text-sm text-[#111111] leading-snug">
                          {item.headline}
                        </h4>
                      </div>

                      <button
                        onClick={(e) => handleDeleteVaultItem(item.id, e)}
                        className="text-gray-400 hover:text-rose-600 p-1 rounded-lg transition-colors cursor-pointer"
                        title="Delete from vault"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Meta info */}
                    <div className="grid grid-cols-2 gap-2 text-xs text-[#6B6B6B] bg-[#FAFAFA] p-2.5 rounded-xl border border-[#EBEBEB]">
                      <div>
                        <span className="font-semibold text-[#111111]">Price:</span>{' '}
                        {item.price || 'Contact for price'}
                      </div>
                      <div>
                        <span className="font-semibold text-[#111111]">Location:</span>{' '}
                        {item.location || 'N/A'}
                      </div>
                      <div>
                        <span className="font-semibold text-[#111111]">Developer:</span>{' '}
                        {item.developerCredit || 'N/A'}
                      </div>
                      <div>
                        <span className="font-semibold text-[#111111]">Last Tone:</span>{' '}
                        {item.lastTone}
                      </div>
                    </div>

                    {/* Photos Preview */}
                    {item.photos && item.photos.length > 0 && (
                      <div className="flex items-center gap-2 overflow-x-auto py-1">
                        {item.photos.slice(0, 4).map((p, idx) => (
                          <img
                            key={idx}
                            src={p}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover border border-[#D9D9D9] shrink-0"
                          />
                        ))}
                        {item.photos.length > 4 && (
                          <span className="text-[10px] font-bold text-[#6B6B6B] bg-[#F5F5F5] px-2 py-3 rounded-lg border border-[#D9D9D9]">
                            +{item.photos.length - 4} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#F0F0F0]">
                      <button
                        onClick={() => handleSelectVaultItemForRepurpose(item)}
                        className="bg-[#0A2540] hover:bg-[#071c30] text-white text-xs font-medium px-3.5 py-1.5 rounded-xl flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Repurpose Copy</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      {item.captions && (
                        <button
                          onClick={() => handleRestoreFullVaultItem(item)}
                          className="bg-white hover:bg-gray-50 text-[#111111] border border-[#D9D9D9] text-xs font-medium px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5 text-[#0A2540]" />
                          <span>Restore History</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
