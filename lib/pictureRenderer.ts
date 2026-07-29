import { AspectRatio, PictureOverlayConfig, PropertyListing } from './types';
import { drawWrappedText } from './canvasText';

export function getCanvasDimensions(aspectRatio: AspectRatio) {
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
}

/**
 * Pure, synchronous draw function. Both `img` and `logoImg` must already be
 * fully loaded (naturalWidth > 0) before calling this — no image loading
 * happens inside, which keeps this safe to call rapidly (e.g. once per
 * exported aspect ratio) without re-decoding images each time.
 */
export function drawPictureOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  img: HTMLImageElement,
  logoImg: HTMLImageElement | null,
  listing: PropertyListing,
  cfg: PictureOverlayConfig
) {
  // 1. Draw background photo centered & scaled to cover
  const imgAspect = img.width / img.height;
  const canvasAspect = width / height;

  let renderW = width;
  let renderH = height;
  let offsetX = 0;
  let offsetY = 0;

  if (imgAspect > canvasAspect) {
    renderH = height;
    renderW = height * imgAspect;
    offsetX = -(renderW - width) / 2;
  } else {
    renderW = width;
    renderH = width / imgAspect;
    offsetY = -(renderH - height) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, renderW, renderH);

  // 2. Draw Text Overlay Bar at Bottom
  const barPadding = width * 0.04;
  const barHeight = height * 0.2;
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

  // Subtle divider top line
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(0, barY, width, 3);

  // Draw Headline Text (wrapped, max 2 lines)
  const headlineFontSize = Math.round(width * (cfg.fontSize / 1000) * 1.6);
  ctx.font = `700 ${headlineFontSize}px Sora, sans-serif`;
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'top';

  const headlineText = listing.headline || 'Exclusive Real Estate Listing';
  const headlineMaxWidth = width - barPadding * 2;
  const afterHeadlineY = drawWrappedText(
    ctx,
    headlineText,
    barPadding,
    barY + barPadding * 0.7,
    headlineMaxWidth,
    headlineFontSize * 1.18,
    2
  );

  // Draw Subtext (Price, Item Code, Developer Credit)
  const subFontSize = Math.round(headlineFontSize * 0.72);
  ctx.font = `600 ${subFontSize}px Inter, sans-serif`;
  ctx.fillStyle = subTextColor;

  const priceText = listing.showPrice && listing.price ? listing.price : '';
  const itemCodeText = listing.itemCode ? `Ref: ${listing.itemCode}` : '';
  const devCreditText = listing.developerCredit
    ? `Marketed by VannieJay for ${listing.developerCredit}`
    : 'Marketed by VannieJay Business Services';

  const line2Parts = [priceText, itemCodeText].filter(Boolean).join('  •  ');
  let cursorY = afterHeadlineY + 6;
  ctx.fillText(line2Parts, barPadding, cursorY, headlineMaxWidth);
  cursorY += subFontSize + 12;

  ctx.font = `500 ${Math.round(subFontSize * 0.85)}px JetBrains Mono, monospace`;
  ctx.fillStyle = subTextColor;
  ctx.fillText(devCreditText, barPadding, cursorY, headlineMaxWidth);

  // 3. Draw Logo Watermark
  if (cfg.showWatermark && logoImg) {
    ctx.save();
    ctx.globalAlpha = cfg.logoOpacity;

    const logoScale = (cfg.logoSize / 100) * (width * 0.16);
    const logoAspect = logoImg.width / logoImg.height || 1;
    const logoW = logoScale;
    const logoH = logoScale / logoAspect;

    // Helper function for 9-grid overlay positioning
    const calculatePosition = (pos: string, itemW: number, itemH: number) => {
      let x = barPadding;
      let y = barPadding;
      const effectiveBottomY = barY > 0 ? barY : height;

      if (pos.includes('Right')) {
        x = width - itemW - barPadding;
      } else if (pos.includes('Center') && !pos.startsWith('Center')) {
        x = (width - itemW) / 2;
      } else if (pos === 'Center') {
        x = (width - itemW) / 2;
      }

      if (pos.startsWith('Bottom')) {
        y = effectiveBottomY - itemH - barPadding;
      } else if (pos.startsWith('Center') || pos === 'Center Left' || pos === 'Center Right') {
        y = (height - itemH) / 2;
      }

      return { x, y };
    };

    const { x: logoX, y: logoY } = calculatePosition(cfg.logoPosition, logoW, logoH);

    // Draw subtle background pill behind logo
    ctx.fillStyle = 'rgba(10, 37, 64, 0.75)';
    ctx.beginPath();
    ctx.roundRect(logoX - 10, logoY - 10, logoW + 20, logoH + 20, 12);
    ctx.fill();

    ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);
    ctx.restore();
  }
}

/** Loads an image and resolves once it's fully decoded, or rejects on error. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src.slice(0, 60)}...`));
    img.src = src;
  });
}

/** Renders a listing photo + overlay to a fresh offscreen canvas and returns a PNG Blob. */
export async function renderPictureToBlob(
  listing: PropertyListing,
  cfg: PictureOverlayConfig,
  photoUrl: string,
  logoUrl: string
): Promise<Blob> {
  const { width, height } = getCanvasDimensions(cfg.aspectRatio);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get 2D canvas context.');

  const [img, logoImg] = await Promise.all([
    loadImage(photoUrl),
    logoUrl ? loadImage(logoUrl).catch(() => null) : Promise.resolve(null),
  ]);

  drawPictureOverlay(ctx, width, height, img, logoImg, listing, cfg);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas toBlob returned null.'));
    }, 'image/png');
  });
}
