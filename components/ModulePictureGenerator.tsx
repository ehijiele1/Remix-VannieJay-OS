'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  PropertyListing,
  PictureOverlayConfig,
  AspectRatio,
  LogoPosition,
  TextBarColor,
  PictureTemplateStyle,
  PropertyBannerOverlay,
  DEFAULT_PICTURE_CONFIG
} from '@/lib/types';
import {
  Download,
  Sliders,
  Sparkles,
  FileImage,
  Copy,
  Check,
  Share2,
  Layers,
  Palette,
  Maximize2,
  Tag,
  Crop,
  ZoomIn,
  Move,
  QrCode,
  Eye,
  EyeOff,
  Grid,
  Link2,
  Bookmark
} from 'lucide-react';
import { motion } from 'motion/react';
import { SocialDirectPublisherModal } from '@/components/SocialDirectPublisherModal';
import { BrandTemplatesModal } from '@/components/BrandTemplatesModal';
import { getBrandAssets } from '@/lib/brand-service';

interface ModulePictureGeneratorProps {
  listing: PropertyListing;
  setListing?: React.Dispatch<React.SetStateAction<PropertyListing>>;
  logoUrl?: string;
  config?: PictureOverlayConfig;
  setConfig?: React.Dispatch<React.SetStateAction<PictureOverlayConfig>>;
}

export const ModulePictureGenerator: React.FC<ModulePictureGeneratorProps> = ({
  listing,
  setListing,
  logoUrl,
  config: externalConfig,
  setConfig: externalSetConfig
}) => {
  const [internalConfig, setInternalConfig] = useState<PictureOverlayConfig>(DEFAULT_PICTURE_CONFIG);

  const config = externalConfig || internalConfig;
  const setConfig = externalSetConfig || setInternalConfig;

  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [draggedPhotoIndex, setDraggedPhotoIndex] = useState<number | null>(null);
  const [dragOverPhotoIndex, setDragOverPhotoIndex] = useState<number | null>(null);

  const handleReorderPhotos = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= listing.photos.length || toIdx >= listing.photos.length) return;
    const updated = [...listing.photos];
    const [removed] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, removed);

    if (setListing) {
      setListing((prev) => ({ ...prev, photos: updated }));
    } else {
      listing.photos = updated;
    }
    setSelectedPhotoIndex(toIdx);
  };
  const [isExportingBatch, setIsExportingBatch] = useState(false);
  const [copiedCanvas, setCopiedCanvas] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [canvasDataUrl, setCanvasDataUrl] = useState<string | null>(null);
  const [showAiPromptGenerator, setShowAiPromptGenerator] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const qrImgRef = useRef<HTMLImageElement | null>(null);

  // Helper for 9-grid overlay position placement
  const calc9Position = (pos: LogoPosition, itemW: number, itemH: number, canvasW: number, canvasH: number, pad: number) => {
    let x = pad;
    let y = pad;

    if (pos.includes('Right')) {
      x = canvasW - itemW - pad;
    } else if (pos.includes('Center') && pos !== 'Center Left' && pos !== 'Center Right') {
      x = (canvasW - itemW) / 2;
    } else if (pos === 'Center') {
      x = (canvasW - itemW) / 2;
    }

    if (pos.startsWith('Bottom')) {
      y = canvasH - itemH - pad;
    } else if (pos.startsWith('Center') || pos === 'Center Left' || pos === 'Center Right') {
      y = (canvasH - itemH) / 2;
    }

    return { x, y };
  };

  const brandAssets = getBrandAssets();
  const activeLogoUrl = logoUrl || brandAssets.logoUrl || '/logo.png';

  const getCanvasDimensions = (aspectRatio: AspectRatio) => {
    switch (aspectRatio) {
      case '1:1':
        return { width: 1080, height: 1080 };
      case '4:5':
        return { width: 1080, height: 1350 };
      case '9:16':
        return { width: 1080, height: 1920 };
      case '16:9':
        return { width: 1920, height: 1080 };
      default:
        return { width: 1080, height: 1080 };
    }
  };

  const drawOverlayOnContext = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      img: HTMLImageElement,
      cfg: PictureOverlayConfig
    ) => {
      // 1. Draw background photo centered & scaled to cover with Focal Point Cropping
      const cropZoom = cfg.cropZoom || 1.0;
      const cropOffsetX = cfg.cropOffsetX || 0; // -100 to 100
      const cropOffsetY = cfg.cropOffsetY || 0; // -100 to 100

      const imgAspect = img.width / img.height;
      const canvasAspect = width / height;

      let renderW = width * cropZoom;
      let renderH = height * cropZoom;
      let offsetX = 0;
      let offsetY = 0;

      if (imgAspect > canvasAspect) {
        renderH = height * cropZoom;
        renderW = height * cropZoom * imgAspect;
      } else {
        renderW = width * cropZoom;
        renderH = (width * cropZoom) / imgAspect;
      }

      // Base centered alignment + focal offset shifting
      offsetX = -(renderW - width) / 2 + (cropOffsetX / 100) * (width * 0.4);
      offsetY = -(renderH - height) / 2 + (cropOffsetY / 100) * (height * 0.4);

      ctx.save();
      ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
      ctx.restore();

      // 2. Draw Banner Overlay (e.g., "JUST LISTED", "PRICE REDUCED")
      const banner = cfg.bannerOverlay || 'JUST LISTED';
      if (banner && banner !== 'NONE') {
        ctx.save();
        const bannerPaddingX = width * 0.04;
        const bannerPaddingY = height * 0.04;
        const bannerH = height * 0.06;
        const fontSize = Math.round(width * 0.028);

        ctx.font = `900 ${fontSize}px Sora, sans-serif`;
        const textMetrics = ctx.measureText(banner);
        const bannerW = textMetrics.width + 48;

        // Banner Color Schemes
        let bgGradientStart = '#0284c7';
        let bgGradientEnd = '#0369a1';

        if (banner === 'PRICE REDUCED' || banner === 'DISTRESS SALE') {
          bgGradientStart = '#dc2626';
          bgGradientEnd = '#991b1b';
        } else if (banner === 'JUST LISTED') {
          bgGradientStart = '#059669';
          bgGradientEnd = '#047857';
        } else if (banner === 'SOLD') {
          bgGradientStart = '#7f1d1d';
          bgGradientEnd = '#450a0a';
        } else if (banner === 'UNDER OFFER') {
          bgGradientStart = '#d97706';
          bgGradientEnd = '#b45309';
        } else if (banner === 'FOR LEASE') {
          bgGradientStart = '#7c3aed';
          bgGradientEnd = '#5b21b6';
        }

        const grad = ctx.createLinearGradient(bannerPaddingX, bannerPaddingY, bannerPaddingX + bannerW, bannerPaddingY + bannerH);
        grad.addColorStop(0, bgGradientStart);
        grad.addColorStop(1, bgGradientEnd);

        // Badge shadow
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(bannerPaddingX, bannerPaddingY, bannerW, bannerH, 14);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.fillText(banner, bannerPaddingX + 24, bannerPaddingY + bannerH / 2 + 1);
        ctx.restore();
      }

      const templateStyle = cfg.templateStyle || 'Classic';

      if (templateStyle === 'Modern Pill') {
        // Floating Pill Layout
        const barPadding = width * 0.05;
        const pillW = width - barPadding * 2;
        const pillH = height * 0.22;
        const pillY = height - pillH - barPadding;

        ctx.save();
        ctx.fillStyle = cfg.textBarColor === 'White' ? 'rgba(255, 255, 255, 0.92)' : 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(barPadding, pillY, pillW, pillH, 24);
        ctx.fill();

        ctx.strokeStyle = cfg.textBarColor === 'White' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 3;
        ctx.stroke();

        const headlineFontSize = Math.round(width * (cfg.fontSize / 1000) * 1.5);
        ctx.font = `700 ${headlineFontSize}px Sora, sans-serif`;
        ctx.fillStyle = cfg.textBarColor === 'White' ? '#0f172a' : '#ffffff';
        ctx.textBaseline = 'top';
        ctx.fillText(listing.headline || 'Prime Real Estate Listing', barPadding + 24, pillY + 20, pillW - 48);

        const subFontSize = Math.round(headlineFontSize * 0.65);
        ctx.font = `600 ${subFontSize}px Inter, sans-serif`;
        ctx.fillStyle = cfg.textBarColor === 'White' ? '#475569' : '#94a3b8';

        const line2Parts = [listing.showPrice && listing.price ? listing.price : '', listing.itemCode ? `Ref: ${listing.itemCode}` : '']
          .filter(Boolean)
          .join('  •  ');
        ctx.fillText(line2Parts, barPadding + 24, pillY + 20 + headlineFontSize + 8);

        ctx.font = `500 ${Math.round(subFontSize * 0.85)}px JetBrains Mono, monospace`;
        ctx.fillText(listing.developerCredit ? `For ${listing.developerCredit}` : 'VannieJay Content Studio', barPadding + 24, pillY + 20 + headlineFontSize + subFontSize + 16);
        ctx.restore();
      } else if (templateStyle === 'Luxury Gold') {
        // Editorial Frame Layout
        ctx.save();
        ctx.strokeStyle = '#d97706'; // Gold Accent
        ctx.lineWidth = width * 0.015;
        ctx.strokeRect(width * 0.03, height * 0.03, width * 0.94, height * 0.94);

        const barHeight = height * 0.2;
        const barY = height - barHeight - width * 0.03;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fillRect(width * 0.03, barY, width * 0.94, barHeight);

        const headlineFontSize = Math.round(width * (cfg.fontSize / 1000) * 1.6);
        ctx.font = `700 ${headlineFontSize}px Sora, sans-serif`;
        ctx.fillStyle = '#fef08a';
        ctx.textBaseline = 'top';
        ctx.fillText(listing.headline || 'Exclusive Listing', width * 0.06, barY + 18);

        const subFontSize = Math.round(headlineFontSize * 0.7);
        ctx.font = `600 ${subFontSize}px Inter, sans-serif`;
        ctx.fillStyle = '#ffffff';
        const line2Parts = [listing.showPrice && listing.price ? listing.price : '', listing.itemCode ? `Ref: ${listing.itemCode}` : ''].filter(Boolean).join('  •  ');
        ctx.fillText(line2Parts, width * 0.06, barY + 18 + headlineFontSize + 8);
        ctx.restore();
      } else if (templateStyle === 'Minimal Corner') {
        // Minimalist Floating Badge
        ctx.save();
        const badgeW = width * 0.55;
        const badgeH = height * 0.16;
        const badgeX = width * 0.04;
        const badgeY = height - badgeH - width * 0.04;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 16);
        ctx.fill();

        const headlineFontSize = Math.round(width * (cfg.fontSize / 1000) * 1.3);
        ctx.font = `700 ${headlineFontSize}px Sora, sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'top';
        ctx.fillText(listing.headline || 'Property Showcase', badgeX + 16, badgeY + 14, badgeW - 32);

        const subFontSize = Math.round(headlineFontSize * 0.7);
        ctx.font = `600 ${subFontSize}px Inter, sans-serif`;
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(listing.showPrice && listing.price ? listing.price : 'Inquire for Price', badgeX + 16, badgeY + 14 + headlineFontSize + 6);
        ctx.restore();
      } else {
        // Classic Overlay Bar
        const barPadding = width * 0.04;
        const barHeight = height * 0.18;
        const barY = height - barHeight;

        let barBgColor = 'rgba(10, 37, 64, 0.92)'; // Navy
        let textColor = '#FFFFFF';
        let subTextColor = '#D9D9D9';

        if (cfg.textBarColor === 'White') {
          barBgColor = 'rgba(255, 255, 255, 0.94)';
          textColor = '#111111';
          subTextColor = '#6B6B6B';
        } else if (cfg.textBarColor === 'Black') {
          barBgColor = 'rgba(17, 17, 17, 0.92)';
          textColor = '#FFFFFF';
          subTextColor = '#D9D9D9';
        }

        ctx.fillStyle = barBgColor;
        ctx.fillRect(0, barY, width, barHeight);

        // Divider top line
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(0, barY, width, 3);

        const headlineFontSize = Math.round(width * (cfg.fontSize / 1000) * 1.6);
        ctx.font = `700 ${headlineFontSize}px Sora, sans-serif`;
        ctx.fillStyle = textColor;
        ctx.textBaseline = 'top';

        const headlineText = listing.headline || 'Exclusive Real Estate Listing';
        ctx.fillText(headlineText, barPadding, barY + barPadding * 0.8, width - barPadding * 2);

        const subFontSize = Math.round(headlineFontSize * 0.72);
        ctx.font = `600 ${subFontSize}px Inter, sans-serif`;
        ctx.fillStyle = subTextColor;

        const priceText = listing.showPrice && listing.price ? listing.price : '';
        const itemCodeText = listing.itemCode ? `Ref: ${listing.itemCode}` : '';
        const devCreditText = listing.developerCredit
          ? `Marketed by VannieJay for ${listing.developerCredit}`
          : 'Marketed by VannieJay Business Services';

        const line2Parts = [priceText, itemCodeText].filter(Boolean).join('  •  ');
        ctx.fillText(line2Parts, barPadding, barY + barPadding * 0.8 + headlineFontSize + 10);

        ctx.font = `500 ${Math.round(subFontSize * 0.85)}px JetBrains Mono, monospace`;
        ctx.fillStyle = subTextColor;
        ctx.fillText(devCreditText, barPadding, barY + barPadding * 0.8 + headlineFontSize + subFontSize + 18);
      }

      // Draw Watermark Logo
      if (cfg.showWatermark && logoImgRef.current) {
        ctx.save();
        ctx.globalAlpha = cfg.logoOpacity;

        const logoScale = (cfg.logoSize / 100) * (width * 0.16);
        const logoW = logoScale;
        const logoH = logoScale;

        const barPadding = width * 0.04;
        const { x: logoX, y: logoY } = calc9Position(cfg.logoPosition, logoW, logoH, width, height, barPadding);

        // Draw background pill behind logo
        ctx.fillStyle = 'rgba(10, 37, 64, 0.85)';
        ctx.beginPath();
        ctx.roundRect(logoX - 8, logoY - 8, logoW + 16, logoH + 16, 12);
        ctx.fill();

        ctx.drawImage(logoImgRef.current, logoX, logoY, logoW, logoH);
        ctx.restore();
      }

      // Draw QR Code Overlay
      if (cfg.showQrCode && qrImgRef.current) {
        ctx.save();
        const qrSize = width * 0.14;
        const barPadding = width * 0.04;
        const qrPos = cfg.qrPosition || 'Bottom Left';
        const { x: qrX, y: qrY } = calc9Position(qrPos, qrSize + 12, qrSize + 26, width, height, barPadding);

        // Draw QR Container Badge
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
        ctx.beginPath();
        ctx.roundRect(qrX, qrY, qrSize + 12, qrSize + 26, 10);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.drawImage(qrImgRef.current, qrX + 6, qrY + 6, qrSize, qrSize);

        // Micro label under QR code
        ctx.fillStyle = '#0f172a';
        ctx.font = `800 ${Math.round(qrSize * 0.12)}px Sora, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('SCAN TO TOUR', qrX + (qrSize + 12) / 2, qrY + qrSize + 18);
        ctx.restore();
      }
    },
    [listing]
  );

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const photoUrl = listing.photos[selectedPhotoIndex] || listing.photos[0];
    if (!photoUrl) return;

    const { width, height } = getCanvasDimensions(config.aspectRatio);
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = photoUrl;
    img.onload = () => {
      drawOverlayOnContext(ctx, width, height, img, config);
      setCanvasDataUrl(canvas.toDataURL('image/png'));
    };
  }, [config, listing, selectedPhotoIndex, drawOverlayOnContext]);

  // Preload Logo
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = activeLogoUrl;
    img.onload = () => {
      logoImgRef.current = img;
      renderCanvas();
    };
  }, [activeLogoUrl, renderCanvas]);

  // Preload QR Code
  useEffect(() => {
    if (config.showQrCode) {
      const qrTargetUrl = config.qrCodeUrl || 'https://vanniejay.com/properties';
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrTargetUrl)}`;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = qrApiUrl;
      img.onload = () => {
        qrImgRef.current = img;
        renderCanvas();
      };
    } else {
      qrImgRef.current = null;
      renderCanvas();
    }
  }, [config.showQrCode, config.qrCodeUrl, renderCanvas]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Copy Canvas Image directly to Clipboard
  const handleCopyCanvasToClipboard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      if (typeof window !== 'undefined' && navigator.clipboard) {
        const dataUrl = canvas.toDataURL('image/png');
        if ('write' in navigator.clipboard && typeof ClipboardItem !== 'undefined') {
          canvas.toBlob(async (blob) => {
            if (blob) {
              try {
                await navigator.clipboard.write([
                  new ClipboardItem({ [blob.type]: blob })
                ]);
                setCopiedCanvas(true);
                setTimeout(() => setCopiedCanvas(false), 2000);
              } catch (e) {
                await (navigator.clipboard as any).writeText(dataUrl);
                setCopiedCanvas(true);
                setTimeout(() => setCopiedCanvas(false), 2000);
              }
            }
          });
        } else {
          await (navigator.clipboard as any).writeText(dataUrl);
          setCopiedCanvas(true);
          setTimeout(() => setCopiedCanvas(false), 2000);
        }
      }
    } catch (err) {
      console.warn('Copy canvas image failed:', err);
    }
  };

  // Download high-res PNG
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    const safeHeadline = (listing.headline || 'Property')
      .replace(/[^a-zA-Z0-9]/gi, '_')
      .slice(0, 20);
    link.download = `VannieJay_${safeHeadline}_${config.aspectRatio}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Batch Export all ratios
  const handleBatchDownloadAll = async () => {
    setIsExportingBatch(true);
    const ratios: AspectRatio[] = ['1:1', '4:5', '9:16', '16:9'];

    for (const ratio of ratios) {
      const { width, height } = getCanvasDimensions(ratio);
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = width;
      tempCanvas.height = height;
      const ctx = tempCanvas.getContext('2d');

      const photoUrl = listing.photos[selectedPhotoIndex] || listing.photos[0];
      if (ctx && photoUrl) {
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.src = photoUrl;
          img.onload = () => {
            drawOverlayOnContext(ctx, width, height, img, { ...config, aspectRatio: ratio });
            const link = document.createElement('a');
            const safeHeadline = (listing.headline || 'Property').replace(/[^a-zA-Z0-9]/gi, '_').slice(0, 15);
            link.download = `VannieJay_${safeHeadline}_${ratio.replace(':', 'x')}.png`;
            link.href = tempCanvas.toDataURL('image/png');
            link.click();
            resolve();
          };
        });
      }
    }
    setIsExportingBatch(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Module Title Header */}
      <motion.div
        whileHover={{ scale: 1.005 }}
        className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
      >
        <div>
          <h2 className="font-heading text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <FileImage className="w-5 h-5 text-indigo-500" />
            Branded Canvas Picture Generator
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create high-resolution marketing images with embedded VannieJay watermark, headline, price, and developer credit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsTemplatesModalOpen(true)}
            className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold px-4 py-2.5 rounded-full transition-all flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Bookmark className="w-4 h-4 text-amber-500" />
            <span>Brand Templates Library</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsShareModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-full transition-all flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Direct Post to Socials</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCopyCanvasToClipboard}
            className="bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold px-4 py-2.5 rounded-full transition-all flex items-center gap-2 cursor-pointer"
          >
            {copiedCanvas ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Image Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-indigo-400" />
                <span>Copy Image</span>
              </>
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownload}
            className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold px-4 py-2.5 rounded-full transition-all flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download ({config.aspectRatio})</span>
          </motion.button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: WYSIWYG Canvas Preview */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="w-full flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>True Canvas Canvas Preview</span>
            </span>
            <span className="text-xs font-mono font-medium text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
              {config.aspectRatio} Ratio
            </span>
          </div>

          <div className="w-full max-w-md aspect-square bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex items-center justify-center p-3 shadow-inner">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-full object-contain rounded-xl shadow-lg"
            />
          </div>

          {/* Draggable & Reorderable Photo Gallery */}
          {listing.photos.length > 0 && (
            <div className="w-full space-y-3 pt-2 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Grid className="w-4 h-4 text-indigo-500" />
                  <span>Draggable Photo Gallery ({listing.photos.length} Images)</span>
                </label>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  Drag thumbnails or use arrows to reorder
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {listing.photos.map((photo, idx) => {
                  const isSelected = selectedPhotoIndex === idx;
                  const isPrimary = idx === 0;
                  const isBeingDragged = draggedPhotoIndex === idx;
                  const isDragOver = dragOverPhotoIndex === idx;

                  return (
                    <div
                      key={idx}
                      draggable
                      onDragStart={() => setDraggedPhotoIndex(idx)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverPhotoIndex(idx);
                      }}
                      onDragLeave={() => setDragOverPhotoIndex(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedPhotoIndex !== null) {
                          handleReorderPhotos(draggedPhotoIndex, idx);
                        }
                        setDraggedPhotoIndex(null);
                        setDragOverPhotoIndex(null);
                      }}
                      onClick={() => setSelectedPhotoIndex(idx)}
                      className={`group relative p-1.5 rounded-2xl border-2 transition-all cursor-grab active:cursor-grabbing bg-white dark:bg-slate-900 ${
                        isSelected
                          ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                          : isDragOver
                          ? 'border-dashed border-amber-500 bg-amber-500/10'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                      } ${isBeingDragged ? 'opacity-40 scale-95' : 'opacity-100'}`}
                    >
                      <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-950">
                        <img src={photo} alt={`Property ${idx + 1}`} className="w-full h-full object-cover" />

                        {isPrimary && (
                          <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
                            Primary
                          </span>
                        )}

                        <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[10px] font-mono px-1.5 py-0.5 rounded-md">
                          #{idx + 1}
                        </span>
                      </div>

                      {/* Quick Reorder Control Buttons */}
                      <div className="flex items-center justify-between gap-1 pt-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorderPhotos(idx, idx - 1);
                          }}
                          disabled={idx === 0}
                          className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-30 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer text-[10px] font-bold"
                          title="Move Left / Earlier"
                        >
                          ◀
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorderPhotos(idx, 0);
                          }}
                          disabled={idx === 0}
                          className="text-[10px] font-bold text-indigo-500 hover:underline px-1 cursor-pointer"
                        >
                          {isPrimary ? 'Cover' : 'Set Cover'}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorderPhotos(idx, idx + 1);
                          }}
                          disabled={idx === listing.photos.length - 1}
                          className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-30 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer text-[10px] font-bold"
                          title="Move Right / Later"
                        >
                          ▶
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Customization Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <h3 className="font-heading text-base font-bold text-slate-900 dark:text-slate-100">
              Canvas Layout Customization
            </h3>
          </div>

          {/* Brand Templates Library Shortcut Card */}
          <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-amber-500/10 p-4 rounded-2xl border border-indigo-500/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-600 text-white rounded-xl">
                <Bookmark className="w-4 h-4" />
              </div>
              <div>
                <span className="font-extrabold text-slate-900 dark:text-slate-100 text-xs block">
                  Brand Templates Library
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Save & load custom logo placements & watermark styles
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsTemplatesModalOpen(true)}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer shrink-0"
            >
              Open Library
            </button>
          </div>

          {/* Property Status Banner Overlay */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-indigo-400" />
              <span>Property Status Banner Overlay</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'JUST LISTED', label: '🟢 Just Listed' },
                { id: 'PRICE REDUCED', label: '🔴 Price Reduced' },
                { id: 'FOR SALE', label: '🔵 For Sale' },
                { id: 'UNDER OFFER', label: '🟠 Under Offer' },
                { id: 'SOLD', label: '🔴 Sold' },
                { id: 'FOR LEASE', label: '🟣 For Lease' },
                { id: 'DISTRESS SALE', label: '⚡ Distress Sale' },
                { id: 'NONE', label: '⚪ No Banner' },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, bannerOverlay: b.id as PropertyBannerOverlay }))}
                  className={`py-2 px-2.5 text-xs font-medium rounded-xl border transition-all text-left cursor-pointer ${
                    (config.bannerOverlay || 'JUST LISTED') === b.id
                      ? 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Focal Point Cropping & Framing */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-950/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Crop className="w-3.5 h-3.5 text-indigo-400" />
                <span>Interactive Focal Point Cropping</span>
              </span>
              <button
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, cropZoom: 1.0, cropOffsetX: 0, cropOffsetY: 0 }))}
                className="text-[10px] font-bold text-indigo-500 hover:underline"
              >
                Reset Framing
              </button>
            </div>

            {/* Zoom Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1"><ZoomIn className="w-3 h-3" /> Photo Zoom</span>
                <span className="font-mono">{((config.cropZoom || 1.0) * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="2.5"
                step="0.05"
                value={config.cropZoom || 1.0}
                onChange={(e) => setConfig((prev) => ({ ...prev, cropZoom: parseFloat(e.target.value) }))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            {/* Horizontal Offset */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1"><Move className="w-3 h-3" /> Horizontal Shift</span>
                <span className="font-mono">{config.cropOffsetX || 0}px</span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                step="2"
                value={config.cropOffsetX || 0}
                onChange={(e) => setConfig((prev) => ({ ...prev, cropOffsetX: parseInt(e.target.value) }))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            {/* Vertical Offset */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1"><Move className="w-3 h-3 rotate-90" /> Vertical Shift</span>
                <span className="font-mono">{config.cropOffsetY || 0}px</span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                step="2"
                value={config.cropOffsetY || 0}
                onChange={(e) => setConfig((prev) => ({ ...prev, cropOffsetY: parseInt(e.target.value) }))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Design Template Picker */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Design Layout Style</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'Classic', label: 'Classic Banner' },
                { id: 'Modern Pill', label: 'Floating Pill' },
                { id: 'Luxury Gold', label: 'Luxury Gold' },
                { id: 'Minimal Corner', label: 'Minimal Badge' },
              ].map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, templateStyle: style.id as PictureTemplateStyle }))}
                  className={`py-2 px-3 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                    (config.templateStyle || 'Classic') === style.id
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio Picker */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Aspect Ratio
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['1:1', '4:5', '9:16', '16:9'] as AspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, aspectRatio: ratio }))}
                  className={`py-2 text-xs font-mono font-medium rounded-xl border transition-all cursor-pointer ${
                    config.aspectRatio === ratio
                      ? 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          {/* Watermark Logo Customization Box */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-950/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Grid className="w-3.5 h-3.5 text-indigo-400" />
                <span>VannieJay Custom Watermark</span>
              </span>
              <button
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, showWatermark: !prev.showWatermark }))}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  config.showWatermark
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {config.showWatermark ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                <span>{config.showWatermark ? 'Watermark Visible' : 'Hidden'}</span>
              </button>
            </div>

            {config.showWatermark && (
              <div className="space-y-3 pt-1">
                {/* 9-Grid Position Picker */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Border & Center Placement (9 Grid)
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      'Top Left', 'Top Center', 'Top Right',
                      'Center Left', 'Center', 'Center Right',
                      'Bottom Left', 'Bottom Center', 'Bottom Right'
                    ] as LogoPosition[]).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, logoPosition: pos }))}
                        className={`py-1.5 text-[10px] font-medium rounded-lg border transition-all cursor-pointer text-center ${
                          config.logoPosition === pos
                            ? 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Logo Size Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                    <span>Watermark Scale</span>
                    <span className="font-mono text-indigo-400">{config.logoSize}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={config.logoSize}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, logoSize: parseInt(e.target.value) }))
                    }
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                {/* Logo Opacity Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                    <span>Watermark Opacity</span>
                    <span className="font-mono text-indigo-400">
                      {Math.round(config.logoOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={config.logoOpacity}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, logoOpacity: parseFloat(e.target.value) }))
                    }
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>

          {/* QR Code Utility Overlay Box */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-950/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-indigo-400" />
                <span>Listing QR Code Overlay</span>
              </span>
              <button
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, showQrCode: !prev.showQrCode }))}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  config.showQrCode
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {config.showQrCode ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                <span>{config.showQrCode ? 'QR Active' : 'Off'}</span>
              </button>
            </div>

            {config.showQrCode && (
              <div className="space-y-3 pt-1">
                {/* Destination Link Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Link2 className="w-3 h-3 text-indigo-400" /> Destination Link
                    </label>
                  </div>
                  <input
                    type="url"
                    value={config.qrCodeUrl || ''}
                    onChange={(e) => setConfig((prev) => ({ ...prev, qrCodeUrl: e.target.value }))}
                    placeholder="https://vanniejay.com/properties/VJ-LK-809"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500"
                  />

                  {/* Preset Link Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          qrCodeUrl: `https://wa.me/2348000000000?text=Hello%20VannieJay,%20I'm%20interested%20in%20inspecting%20ref:${listing.itemCode || 'PROPERTY'}`
                        }))
                      }
                      className="text-[10px] font-medium bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-md border border-emerald-500/20 cursor-pointer"
                    >
                      📲 WhatsApp Direct Link
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          qrCodeUrl: `https://vanniejay.com/properties/${listing.itemCode || listing.id || 'showcase'}`
                        }))
                      }
                      className="text-[10px] font-medium bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md border border-indigo-500/20 cursor-pointer"
                    >
                      🌐 Web Landing Page
                    </button>
                  </div>
                </div>

                {/* QR Code Position Grid */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    QR Code Position (9 Grid)
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      'Top Left', 'Top Center', 'Top Right',
                      'Center Left', 'Center', 'Center Right',
                      'Bottom Left', 'Bottom Center', 'Bottom Right'
                    ] as LogoPosition[]).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, qrPosition: pos }))}
                        className={`py-1.5 text-[10px] font-medium rounded-lg border transition-all cursor-pointer text-center ${
                          (config.qrPosition || 'Bottom Left') === pos
                            ? 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                {/* QR Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (config.qrCodeUrl) {
                        navigator.clipboard.writeText(config.qrCodeUrl);
                        alert('QR Code URL copied to clipboard!');
                      }
                    }}
                    className="flex-1 bg-white dark:bg-slate-900 hover:bg-slate-100 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-800 text-[11px] font-bold py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3 text-indigo-400" />
                    <span>Copy QR URL</span>
                  </button>
                  <a
                    href={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(config.qrCodeUrl || 'https://vanniejay.com')}`}
                    target="_blank"
                    rel="noreferrer"
                    download={`VannieJay_QR_${listing.itemCode || 'listing'}.png`}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer text-center"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download QR</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Optional AI Photography Prompt Generator Toggle */}
          <div className="bg-gradient-to-r from-indigo-900/10 via-purple-900/10 to-indigo-900/10 border border-indigo-500/30 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  AI Photography Prompt Generator
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowAiPromptGenerator(!showAiPromptGenerator)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  showAiPromptGenerator
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
                }`}
              >
                {showAiPromptGenerator ? 'Hide Prompts' : 'Generate Prompts'}
              </button>
            </div>

            {showAiPromptGenerator && (
              <div className="space-y-3 pt-2 text-xs border-t border-indigo-500/20 animate-in fade-in duration-200">
                <p className="text-[#6B6B6B] text-[11px]">
                  Suggested photography prompts and lighting cues optimized for Midjourney, DALL-E 3, or Imagen based on &ldquo;{listing.headline || 'Property'}&rdquo;:
                </p>

                <div className="space-y-2">
                  {[
                    {
                      label: '🌅 Golden Hour Exterior',
                      prompt: `Dramatic twilight architectural photography of ${listing.headline || 'modern property'} in ${listing.location || 'Lagos'}, warm interior glow through floor-to-ceiling glass, manicured tropical landscaping, Hasselblad 24mm tilt-shift, 8k hyper-detailed.`
                    },
                    {
                      label: '☀️ Bright Interior Living Staging',
                      prompt: `Architectural Digest interior photo of spacious living room for ${listing.propertyType || 'duplex'}, natural morning sunlight, luxury white marble flooring, plush minimalist staging, ultra-sharp depth of field.`
                    },
                    {
                      label: '🚁 Cinematic Drone Aerial View',
                      prompt: `High-resolution 4K drone aerial photograph of ${listing.location || 'gated neighborhood'} estate, lush tree-lined access road, golden morning light, professional real estate showcase.`
                    }
                  ].map((p, pIdx) => (
                    <div key={pIdx} className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{p.label}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(p.prompt);
                            alert('Photography prompt copied to clipboard!');
                          }}
                          className="text-[10px] font-semibold text-indigo-500 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono leading-relaxed bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200/50 dark:border-slate-800/50">
                        {p.prompt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Text Bar Color Style */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-indigo-400" />
              <span>Overlay Text Bar Color</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Navy', 'Black', 'White'] as TextBarColor[]).map((clr) => (
                <button
                  key={clr}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, textBarColor: clr }))}
                  className={`py-2 text-xs font-medium rounded-xl border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    config.textBarColor === clr
                      ? 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  {clr}
                </button>
              ))}
            </div>
          </div>

          {/* Logo Size Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Watermark Size</span>
              <span className="font-mono text-slate-400">{config.logoSize}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={config.logoSize}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, logoSize: parseInt(e.target.value) }))
              }
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          {/* Logo Opacity Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Watermark Opacity</span>
              <span className="font-mono text-slate-400">
                {Math.round(config.logoOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={config.logoOpacity}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, logoOpacity: parseFloat(e.target.value) }))
              }
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          {/* Batch Export Button */}
          <div className="pt-2">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleBatchDownloadAll}
              disabled={isExportingBatch}
              className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-xs font-semibold py-3 rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>{isExportingBatch ? 'Exporting All Ratios...' : 'Batch Export All 4 Ratios'}</span>
            </motion.button>
          </div>
        </div>
      </div>

      <SocialDirectPublisherModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        listing={listing}
        captions={{
          linkedin: listing.description,
          instagram: listing.headline,
          facebook: listing.description,
          whatsappStatus: listing.headline
        }}
        hashtags={['#NigerianRealEstate', '#VannieJay', '#PropertyListing']}
        canvasDataUrl={canvasDataUrl}
      />

      <BrandTemplatesModal
        isOpen={isTemplatesModalOpen}
        onClose={() => setIsTemplatesModalOpen(false)}
        currentConfig={config}
        onApplyTemplate={(newSettings) => setConfig((prev) => ({ ...prev, ...newSettings }))}
      />
    </div>
  );
};
