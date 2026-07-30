'use client';

import React, { useState } from 'react';
import { X, Archive, Download, CheckCircle2, CheckSquare, Square, FileText, Image as ImageIcon, Video, MessageSquareQuote } from 'lucide-react';
import { VaultItem } from '@/lib/types';
import JSZip from 'jszip';
import { formatDateString } from '@/lib/vault-service';

interface BulkExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  vaultItems: VaultItem[];
}

export const BulkExportModal: React.FC<BulkExportModalProps> = ({ isOpen, onClose, vaultItems }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(() => vaultItems.map((i) => i.id));
  const [exportCaptions, setExportCaptions] = useState(true);
  const [exportSummaries, setExportSummaries] = useState(true);
  const [exportVideoScripts, setExportVideoScripts] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  if (!isOpen) return null;

  const toggleSelectAll = () => {
    if (selectedIds.length === vaultItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(vaultItems.map((i) => i.id));
    }
  };

  const toggleSelectItem = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleRunBulkExport = async () => {
    if (selectedIds.length === 0) return;
    setIsExporting(true);
    try {
      const zip = new JSZip();
      const selectedVaultItems = vaultItems.filter((v) => selectedIds.includes(v.id));

      // 1. Create root README
      const readmeText = `=======================================================
VANNIEJAY CONTENT STUDIO — BULK MARKETING EXPORT BUNDLE
=======================================================
Export Date: ${new Date().toISOString()}
Exported Listings Count: ${selectedVaultItems.length}

INCLUDED PLATFORMS & FORMATS:
1. /Captions/ — Platform-optimized social media captions (LinkedIn, Instagram, Facebook, WhatsApp Status).
2. /Listing_Summaries/ — Complete real estate listing specifications & metadata.
3. /Video_Storyboards/ — Video Reel scene directions, overlay texts, and voiceover pacing.

HOW TO USE ON MOBILE / DESKTOP:
• WhatsApp Status: Copy text from /Captions/whatsapp_status.txt and paste directly into WhatsApp Status.
• Instagram / Facebook / LinkedIn: Use captions in /Captions/[platform].txt paired with your property photos.

Marketed by VannieJay Business Services (Nigeria).
`;
      zip.file("README_VANNIEJAY_BUNDLE.txt", readmeText);

      // Folder structure
      const captionsFolder = zip.folder("Captions");
      const summariesFolder = zip.folder("Listing_Summaries");
      const videoFolder = zip.folder("Video_Storyboards");

      // Consolidated captions files
      let linkedinCombined = "=== VANNIEJAY LINKEDIN CAPTIONS ===\n\n";
      let instagramCombined = "=== VANNIEJAY INSTAGRAM CAPTIONS ===\n\n";
      let facebookCombined = "=== VANNIEJAY FACEBOOK CAPTIONS ===\n\n";
      let whatsappCombined = "=== VANNIEJAY WHATSAPP STATUS CAPTIONS ===\n\n";

      selectedVaultItems.forEach((item, idx) => {
        const itemPrefix = `PROPERTY #${idx + 1}: ${item.headline} (${item.itemCode || 'No Ref'})\n`;

        if (item.captions) {
          if (item.captions.linkedin) linkedinCombined += `${itemPrefix}${item.captions.linkedin}\n\n-------------------------------\n\n`;
          if (item.captions.instagram) instagramCombined += `${itemPrefix}${item.captions.instagram}\n\n-------------------------------\n\n`;
          if (item.captions.facebook) facebookCombined += `${itemPrefix}${item.captions.facebook}\n\n-------------------------------\n\n`;
          if (item.captions.whatsappStatus) whatsappCombined += `${itemPrefix}${item.captions.whatsappStatus}\n\n-------------------------------\n\n`;
        }

        // Individual Property Summary File
        if (exportSummaries && summariesFolder) {
          const summaryContent = `PROPERTY HEADLINE: ${item.headline}
ITEM CODE: ${item.itemCode || 'N/A'}
PRICE: ${item.price || 'Price on Application'}
LOCATION: ${item.location || 'N/A'}
PROPERTY TYPE: ${item.propertyType}
BEDROOMS / SPECS: ${item.bedrooms || 'N/A'}
DEVELOPER CREDIT: ${item.developerCredit || 'N/A'}
PROCESSED DATE: ${formatDateString(item.processedAt)}
TONE: ${item.lastTone}

DESCRIPTION:
${item.description}
`;
          const safeName = (item.itemCode || item.headline).replace(/[^a-zA-Z0-9_-]/g, '_');
          summariesFolder.file(`${safeName}_details.txt`, summaryContent);
        }

        // Video Storyboard file
        if (exportVideoScripts && videoFolder && item.storyboardScenes) {
          const safeName = (item.itemCode || item.headline).replace(/[^a-zA-Z0-9_-]/g, '_');
          const scriptText = `VIDEO REEL STORYBOARD — ${item.headline}
Item Code: ${item.itemCode || 'N/A'}

SCENES:
${item.storyboardScenes
  .map(
    (s) =>
      `Scene ${s.sceneNumber} (${s.durationSeconds}s) [Direction: ${s.panDirection}]
Overlay Text: "${s.overlayText}"
Voiceover Note: ${s.voiceoverNote}`
  )
  .join('\n\n')}
`;
          videoFolder.file(`${safeName}_video_script.txt`, scriptText);
        }
      });

      if (exportCaptions && captionsFolder) {
        captionsFolder.file("linkedin_captions.txt", linkedinCombined);
        captionsFolder.file("instagram_captions.txt", instagramCombined);
        captionsFolder.file("facebook_captions.txt", facebookCombined);
        captionsFolder.file("whatsapp_status.txt", whatsappCombined);
      }

      // Generate zip and trigger native browser download
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `VannieJay_Bulk_Marketing_Assets_${selectedVaultItems.length}_Listings.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      setExportDone(true);
      setTimeout(() => setExportDone(false), 3000);
    } catch (err) {
      console.error('Error generating bulk ZIP file:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#D9D9D9] space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between border-b border-[#D9D9D9] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A2540] text-white flex items-center justify-center shadow-xs">
              <Archive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-[#111111]">
                Bulk Marketing ZIP Exporter
              </h3>
              <p className="text-xs text-[#6B6B6B]">
                Export multiple property marketing packages as a single compressed ZIP file
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F5F5F5] transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Type Checkboxes */}
        <div className="p-4 bg-[#FAF9F5] border border-[#D9D9D9] rounded-xl space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-[#0A2540] block">
            Include in ZIP Bundle:
          </label>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#111111]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={exportCaptions}
                onChange={(e) => setExportCaptions(e.target.checked)}
                className="rounded border-[#D9D9D9] text-[#0A2540] focus:ring-[#0A2540]"
              />
              <MessageSquareQuote className="w-3.5 h-3.5 text-[#0A2540]" />
              Social Captions (LinkedIn, IG, FB, WhatsApp)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={exportSummaries}
                onChange={(e) => setExportSummaries(e.target.checked)}
                className="rounded border-[#D9D9D9] text-[#0A2540] focus:ring-[#0A2540]"
              />
              <FileText className="w-3.5 h-3.5 text-[#0A2540]" />
              Property Summaries
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={exportVideoScripts}
                onChange={(e) => setExportVideoScripts(e.target.checked)}
                className="rounded border-[#D9D9D9] text-[#0A2540] focus:ring-[#0A2540]"
              />
              <Video className="w-3.5 h-3.5 text-[#0A2540]" />
              Video Reel Storyboard Scripts
            </label>
          </div>
        </div>

        {/* Vault Item Selector */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0A2540]">
              Select Vault Properties to Export ({selectedIds.length} of {vaultItems.length})
            </span>
            <button
              onClick={toggleSelectAll}
              className="text-xs text-[#0A2540] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              {selectedIds.length === vaultItems.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {vaultItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => toggleSelectItem(item.id)}
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0A2540] bg-[#0A2540]/5'
                      : 'border-[#D9D9D9] hover:bg-[#F5F5F5]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#0A2540]" />
                    ) : (
                      <Square className="w-4 h-4 text-[#6B6B6B]" />
                    )}
                    <div>
                      <div className="font-bold text-[#111111] line-clamp-1">{item.headline}</div>
                      <div className="text-[11px] text-[#6B6B6B] flex items-center gap-2">
                        <span>{item.price || 'No Price'}</span>
                        <span>•</span>
                        <span>{item.location || 'No Location'}</span>
                        {item.itemCode && (
                          <>
                            <span>•</span>
                            <span className="font-mono text-[#0A2540]">{item.itemCode}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] bg-white border border-[#D9D9D9] text-[#6B6B6B] px-2 py-0.5 rounded-full font-medium">
                    v{item.version || 1} {item.variantType || 'Original'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-[#D9D9D9] pt-4">
          <span className="text-xs text-[#6B6B6B]">
            Compression API: Native Browser JSZip
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#D9D9D9] text-[#111111] text-xs font-semibold hover:bg-[#F5F5F5] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleRunBulkExport}
              disabled={isExporting || selectedIds.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#0A2540] hover:bg-[#071c30] text-white text-xs font-semibold transition-all flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isExporting ? (
                <span>Generating ZIP Archive...</span>
              ) : exportDone ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Downloaded ZIP Package!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download ZIP ({selectedIds.length} Properties)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
