import { BrandAssets, DEFAULT_BRAND_ASSETS, BrandTemplatePreset, DEFAULT_BRAND_TEMPLATES } from './types';

const BRAND_STORAGE_KEY = 'vanniejay_brand_assets';
const TEMPLATES_STORAGE_KEY = 'vanniejay_brand_templates';

export function getBrandAssets(): BrandAssets {
  if (typeof window === 'undefined') return DEFAULT_BRAND_ASSETS;
  try {
    const saved = localStorage.getItem(BRAND_STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_BRAND_ASSETS, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.warn('Failed to parse brand assets from storage:', e);
  }
  return DEFAULT_BRAND_ASSETS;
}

export function saveBrandAssets(assets: BrandAssets): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(assets));
  } catch (e) {
    console.warn('Failed to save brand assets to storage:', e);
  }
}

export function getBrandTemplates(): BrandTemplatePreset[] {
  if (typeof window === 'undefined') return DEFAULT_BRAND_TEMPLATES;
  try {
    const saved = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to parse brand templates from storage:', e);
  }
  return DEFAULT_BRAND_TEMPLATES;
}

export function saveBrandTemplates(templates: BrandTemplatePreset[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
  } catch (e) {
    console.warn('Failed to save brand templates to storage:', e);
  }
}

export function addBrandTemplate(newTemplate: Omit<BrandTemplatePreset, 'id' | 'createdAt'>): BrandTemplatePreset {
  const current = getBrandTemplates();
  const created: BrandTemplatePreset = {
    ...newTemplate,
    id: `template-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  const updated = [created, ...current];
  saveBrandTemplates(updated);
  return created;
}

export function deleteBrandTemplate(id: string): void {
  const current = getBrandTemplates();
  const updated = current.filter((t) => t.id !== id);
  saveBrandTemplates(updated);
}

