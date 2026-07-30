import { PropertyListing, StoryboardScene } from './types';
import { drawWrappedText } from './canvasText';
import { loadImage } from './pictureRenderer';

export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export interface ActiveSceneInfo {
  scene: StoryboardScene;
  sceneProgress: number;
}

export function findActiveScene(scenes: StoryboardScene[], time: number): ActiveSceneInfo {
  let accumulatedTime = 0;
  let activeScene = scenes[0];
  let sceneStartTime = 0;

  for (const scene of scenes) {
    if (time >= accumulatedTime && time <= accumulatedTime + scene.durationSeconds) {
      activeScene = scene;
      sceneStartTime = accumulatedTime;
      break;
    }
    accumulatedTime += scene.durationSeconds;
  }

  const sceneProgress = Math.min(
    1,
    Math.max(0, (time - sceneStartTime) / (activeScene?.durationSeconds || 1))
  );

  return { scene: activeScene, sceneProgress };
}

/**
 * Preloads every photo referenced by the storyboard into a Map keyed by photo
 * URL, so `drawVideoFrame` can stay fully synchronous. Loading images inside
 * the per-frame draw call (the original bug) meant every one of the 30
 * frames-per-second re-decoded a multi-megabyte photo from scratch, which
 * produced dropped/blank frames during export and stutter during preview.
 */
export async function preloadStoryboardImages(
  photos: string[]
): Promise<Map<string, HTMLImageElement>> {
  const uniqueUrls = Array.from(new Set(photos));
  const entries = await Promise.all(
    uniqueUrls.map(async (url) => {
      try {
        const img = await loadImage(url);
        return [url, img] as const;
      } catch {
        return null;
      }
    })
  );
  const map = new Map<string, HTMLImageElement>();
  for (const entry of entries) {
    if (entry) map.set(entry[0], entry[1]);
  }
  return map;
}

/** Pure, synchronous frame draw — all images must already be in `imageCache`. */
export function drawVideoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  storyboardScenes: StoryboardScene[],
  listing: PropertyListing,
  imageCache: Map<string, HTMLImageElement>,
  logoImg: HTMLImageElement | null
) {
  ctx.clearRect(0, 0, width, height);
  if (storyboardScenes.length === 0) return;

  const { scene: activeScene, sceneProgress } = findActiveScene(storyboardScenes, time);
  const photoUrl = listing.photos[activeScene.imageIndex] || listing.photos[0];
  const img = photoUrl ? imageCache.get(photoUrl) : undefined;
  if (!img) return; // Not loaded yet — caller should ensure preload finished first.

  // Ken Burns Motion calculations
  let scale = 1.0;
  let shiftX = 0;
  let shiftY = 0;

  if (activeScene.panDirection === 'zoom-in') {
    scale = 1.0 + sceneProgress * 0.18;
  } else if (activeScene.panDirection === 'zoom-out') {
    scale = 1.18 - sceneProgress * 0.18;
  } else if (activeScene.panDirection === 'pan-left') {
    scale = 1.15;
    shiftX = (sceneProgress - 0.5) * (width * 0.1);
  } else if (activeScene.panDirection === 'pan-right') {
    scale = 1.15;
    shiftX = (0.5 - sceneProgress) * (width * 0.1);
  }

  ctx.save();
  ctx.translate(width / 2 + shiftX, height / 2 + shiftY);
  ctx.scale(scale, scale);

  // Draw background image scaled to cover
  const imgAspect = img.width / img.height;
  const canvasAspect = width / height;

  let renderW = width;
  let renderH = height;

  if (imgAspect > canvasAspect) {
    renderH = height;
    renderW = height * imgAspect;
  } else {
    renderW = width;
    renderH = width / imgAspect;
  }

  ctx.drawImage(img, -renderW / 2, -renderH / 2, renderW, renderH);
  ctx.restore();

  // Top & Bottom Vignette Gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, 'rgba(0,0,0,0.6)');
  grad.addColorStop(0.2, 'rgba(0,0,0,0)');
  grad.addColorStop(0.7, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(10,37,64,0.95)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Draw Logo Watermark at Top Right
  if (logoImg) {
    const logoSize = width * 0.14;
    const logoAspect = logoImg.width / logoImg.height || 1;
    const logoW = logoSize;
    const logoH = logoSize / logoAspect;
    const logoX = width - logoW - 40;
    const logoY = 50;

    ctx.fillStyle = 'rgba(10, 37, 64, 0.85)';
    ctx.beginPath();
    ctx.roundRect(logoX - 12, logoY - 12, logoW + 24, logoH + 24, 16);
    ctx.fill();

    ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);
  }

  // Draw Scene Overlay Card at Bottom (wrapped, max 2 lines)
  const barPadding = width * 0.06;
  const textMaxWidth = width - barPadding * 2;
  let barY = height - 460;

  ctx.font = '700 52px Sora, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'top';
  const textToDisplay = activeScene.overlayText || listing.headline;
  barY = drawWrappedText(ctx, textToDisplay, barPadding, barY, textMaxWidth, 60, 2);

  // Subtext
  ctx.font = '600 36px Inter, sans-serif';
  ctx.fillStyle = '#D9D9D9';
  const priceText = listing.showPrice && listing.price ? listing.price : '';
  const itemCodeText = listing.itemCode ? `Ref: ${listing.itemCode}` : '';
  const subLine = [priceText, itemCodeText].filter(Boolean).join('  •  ');
  ctx.fillText(subLine, barPadding, barY + 14, textMaxWidth);

  // Developer Credit Line
  ctx.font = '500 28px JetBrains Mono, monospace';
  ctx.fillStyle = '#A0A0A0';
  const creditLine = listing.developerCredit
    ? `Marketed by VannieJay for ${listing.developerCredit}`
    : 'Marketed by VannieJay Business Services';
  ctx.fillText(creditLine, barPadding, barY + 68, textMaxWidth);
}

/** Picks the best supported MediaRecorder mime type, preferring real MP4 output. */
export function pickBestRecorderMimeType(): { mimeType: string; extension: string } {
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];

  for (const candidate of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(candidate.mimeType)) {
      return candidate;
    }
  }
  // Last resort: let the browser pick its own default.
  return { mimeType: '', extension: 'webm' };
}
