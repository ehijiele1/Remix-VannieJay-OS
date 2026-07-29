'use client';

import { useCallback, useEffect, useState } from 'react';

export const CUSTOM_LOGO_STORAGE_KEY = 'vanniejay_custom_logo';
export const DEFAULT_LOGO_PATH = '/logo.png';
const LOGO_UPDATED_EVENT = 'vanniejay:logo-updated';
const MAX_LOGO_DIMENSION = 512; // px, longest side
const MAX_STORED_LOGO_BYTES = 1.5 * 1024 * 1024; // ~1.5MB as a data URL

/**
 * Resizes an uploaded logo file down to a reasonable max dimension and
 * re-encodes it as PNG (to preserve transparency) before it's stored. This
 * keeps a single logo well within localStorage's per-origin quota even if
 * the person uploads a large source file straight from their phone.
 */
export function resizeLogoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const scale = Math.min(1, MAX_LOGO_DIMENSION / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas is not available in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/png');

        if (dataUrl.length > MAX_STORED_LOGO_BYTES) {
          reject(new Error('This logo is too large even after resizing. Try a simpler image.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function saveCustomLogo(dataUrl: string) {
  try {
    localStorage.setItem(CUSTOM_LOGO_STORAGE_KEY, dataUrl);
    window.dispatchEvent(new CustomEvent(LOGO_UPDATED_EVENT, { detail: dataUrl }));
    return true;
  } catch (e) {
    console.warn('Could not save custom logo to localStorage:', e);
    return false;
  }
}

export function clearCustomLogo() {
  try {
    localStorage.removeItem(CUSTOM_LOGO_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(LOGO_UPDATED_EVENT, { detail: null }));
  } catch (e) {
    console.warn('Could not clear custom logo from localStorage:', e);
  }
}

function readStoredLogo(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(CUSTOM_LOGO_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Returns the active logo URL (custom upload if one exists, otherwise the
 * bundled default) plus a flag telling callers whether it's a real business
 * logo or the placeholder — used to drive the audit checklist warning.
 */
export function useCustomLogo() {
  const [customLogo, setCustomLogoState] = useState<string | null>(() => readStoredLogo());
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsHydrated(true), 0);

    const handleUpdate = (e: Event) => {
      const detail = (e as CustomEvent<string | null>).detail;
      setCustomLogoState(detail ?? null);
    };
    window.addEventListener(LOGO_UPDATED_EVENT, handleUpdate);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(LOGO_UPDATED_EVENT, handleUpdate);
    };
  }, []);

  const setCustomLogo = useCallback((dataUrl: string) => {
    if (saveCustomLogo(dataUrl)) {
      setCustomLogoState(dataUrl);
    }
  }, []);

  const removeCustomLogo = useCallback(() => {
    clearCustomLogo();
    setCustomLogoState(null);
  }, []);

  return {
    logoUrl: customLogo || DEFAULT_LOGO_PATH,
    hasCustomLogo: Boolean(customLogo),
    isHydrated,
    setCustomLogo,
    removeCustomLogo,
  };
}
