import { PropertyListing, VaultItem, PlatformCaptions, StoryboardScene } from './types';

const VAULT_STORAGE_KEY = 'vanniejay_eflier_vault';

// Default initial vault items showing multiple version histories (Original vs Repurposed)
export const INITIAL_VAULT: VaultItem[] = [
  {
    id: 'vault-demo-01-v2',
    itemCode: 'MEDORF-LK-014',
    headline: 'Contemporary 3-Bed Duplex in Prime Secured Estate',
    price: '₦45,000,000',
    location: 'Awoyaya Axis, Ogun / Lagos Corridor',
    propertyType: 'Duplex',
    bedrooms: '3 Bedrooms Detached',
    developerCredit: 'Pertinence Group',
    description: 'Ultra-modern 3-bedroom fully detached duplex featuring a spacious anteroom, contemporary fitted kitchen, marble floor finishings, all rooms ensuite, state-of-the-art security fittings, and 24/7 power supply in a gated estate.',
    photos: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80'
    ],
    lastTone: 'Investor Focused',
    processedAt: '2026-07-22T08:30:00.000Z',
    fileFingerprint: 'demo-duplex-flier.png-1024500-1721500000000',
    fileHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    version: 2,
    variantType: 'Repurposed',
    parentItemId: 'vault-demo-01',
    captions: {
      linkedin: '🔥 Investor Special: Prime 3-Bed Duplex in Awoyaya Corridor with High Projected Rental Returns.',
      instagram: '✨ Investor Angle: Secure this 3-Bed Duplex before prices jump! 💰 ₦45,000,000.',
      facebook: 'Looking for high yield property in Ogun/Lagos corridor? Check out this 3-Bed Duplex.',
      whatsappStatus: '💰 High Yield 3-Bed Duplex in Awoyaya | ₦45M | Instant Allocation'
    },
    hashtags: ['#InvestmentProperty', '#LagosRealEstate', '#PropertyYield', '#VannieJayStudio'],
    storyboardScenes: [
      {
        sceneNumber: 1,
        imageIndex: 0,
        durationSeconds: 4,
        panDirection: 'zoom-in',
        overlayText: 'High ROI 3-Bed Duplex Investment',
        voiceoverNote: 'High energy opening focusing on capital appreciation.'
      }
    ]
  },
  {
    id: 'vault-demo-01',
    itemCode: 'MEDORF-LK-014',
    headline: 'Contemporary 3-Bed Duplex in Prime Secured Estate',
    price: '₦45,000,000',
    location: 'Awoyaya Axis, Ogun / Lagos Corridor',
    propertyType: 'Duplex',
    bedrooms: '3 Bedrooms Detached',
    developerCredit: 'Pertinence Group',
    description: 'Ultra-modern 3-bedroom fully detached duplex featuring a spacious anteroom, contemporary fitted kitchen, marble floor finishings, all rooms ensuite, state-of-the-art security fittings, and 24/7 power supply in a gated estate.',
    photos: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80'
    ],
    lastTone: 'Premium & Aspirational',
    processedAt: '2026-07-21T12:00:00.000Z',
    fileFingerprint: 'demo-duplex-flier.png-1024500-1721500000000',
    fileHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    version: 1,
    variantType: 'Original',
    captions: {
      linkedin: '🌟 Modern Luxury Living: Contemporary 3-Bed Duplex in Awoyaya Axis.',
      instagram: '🏡 Your Dream Home Awaits! 3-Bedroom Detached Duplex in Secured Estate.',
      facebook: 'Experience comfort and security in this 3-Bed Duplex in Awoyaya.',
      whatsappStatus: '🏡 Luxury 3-Bed Duplex | ₦45M | Contact VannieJay'
    },
    hashtags: ['#LuxuryHome', '#DuplexForSale', '#AwoyayaProperties', '#VannieJayStudio'],
    storyboardScenes: [
      {
        sceneNumber: 1,
        imageIndex: 0,
        durationSeconds: 4,
        panDirection: 'zoom-in',
        overlayText: 'Contemporary 3-Bed Duplex in Prime Estate',
        voiceoverNote: 'Aspirational, warm tone.'
      }
    ]
  },
  {
    id: 'vault-demo-02',
    itemCode: 'STP-203',
    headline: 'High-Growth 600sqm Land in Ibeju-Lekki Hub',
    price: '₦18,500,000',
    location: 'Free Trade Zone Corridor, Ibeju-Lekki, Lagos',
    propertyType: 'Land',
    bedrooms: '600 SQM Plot',
    developerCredit: 'Site Tech Partnership',
    description: 'Dry 600sqm residential plot in a fast-developing commercial and residential hub. Free from government acquisition, excellent topography, perimeter fencing, instant allocation, and high ROI projection.',
    photos: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1524813686514-a57563d77965?auto=format&fit=crop&w=1200&q=80'
    ],
    lastTone: 'Investor Focused',
    processedAt: '2026-07-20T12:00:00.000Z',
    fileFingerprint: 'demo-land-flier.png-854000-1721400000000',
    fileHash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    version: 1,
    variantType: 'Original'
  }
];

export function formatDateString(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export async function calculateSHA256(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    console.warn('SHA-256 computation fallback:', e);
    return `${file.name}-${file.size}-${file.lastModified}`;
  }
}

export function getVaultItems(): VaultItem[] {
  if (typeof window === 'undefined') return INITIAL_VAULT;
  try {
    const data = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!data) {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(INITIAL_VAULT));
      return INITIAL_VAULT;
    }
    return JSON.parse(data);
  } catch (e) {
    console.warn('Failed to load eFlier vault from localStorage:', e);
    return INITIAL_VAULT;
  }
}

export interface SaveVaultOptions {
  fileFingerprint?: string;
  fileHash?: string;
  isNewVersion?: boolean;
  variantType?: 'Original' | 'Repurposed';
  parentItemId?: string;
}

export function saveVaultItem(
  listing: PropertyListing,
  captions?: PlatformCaptions,
  hashtags?: string[],
  storyboardScenes?: StoryboardScene[],
  options?: SaveVaultOptions
): VaultItem {
  const vault = getVaultItems();
  const fileHash = options?.fileHash;
  const fileFingerprint = options?.fileFingerprint;

  // Find all existing versions for this listing
  const matchingVersions = getVersionsForItemCodeOrHash(
    listing.itemCode,
    fileHash,
    listing.headline
  );

  let version = 1;
  let variantType: 'Original' | 'Repurposed' = options?.variantType || 'Original';
  let parentItemId = options?.parentItemId;
  let itemId = `vault-${Date.now()}`;

  if (matchingVersions.length > 0) {
    const highestVersion = Math.max(...matchingVersions.map((v) => v.version || 1));
    const parent = matchingVersions[matchingVersions.length - 1]; // oldest original
    parentItemId = parent.id;

    if (options?.isNewVersion) {
      // Force new version creation
      version = highestVersion + 1;
      variantType = 'Repurposed';
    } else {
      // Update the latest item in place unless explicitly asked for a new version
      const latest = matchingVersions[0];
      itemId = latest.id;
      version = latest.version || 1;
      variantType = latest.variantType || 'Original';
    }
  }

  const updatedItem: VaultItem = {
    id: itemId,
    itemCode: listing.itemCode || null,
    headline: listing.headline,
    price: listing.price || null,
    location: listing.location || null,
    propertyType: listing.propertyType,
    bedrooms: listing.bedrooms || null,
    developerCredit: listing.developerCredit || '',
    description: listing.description || '',
    photos: listing.photos || [],
    lastTone: listing.tone,
    processedAt: new Date().toISOString(),
    fileFingerprint,
    fileHash,
    version,
    variantType,
    parentItemId,
    captions,
    hashtags,
    storyboardScenes
  };

  const existingIndex = vault.findIndex((v) => v.id === itemId);
  if (existingIndex >= 0) {
    vault[existingIndex] = updatedItem;
  } else {
    vault.unshift(updatedItem);
  }

  try {
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
  } catch (e) {
    console.warn('Failed to save eFlier vault item:', e);
  }

  return updatedItem;
}

export function getVersionsForItemCodeOrHash(
  itemCode?: string | null,
  fileHash?: string | null,
  headline?: string | null,
  vaultList?: VaultItem[]
): VaultItem[] {
  const vault = vaultList || getVaultItems();
  return vault.filter((v) => {
    if (fileHash && v.fileHash === fileHash) return true;
    if (
      itemCode &&
      v.itemCode &&
      itemCode.trim().toLowerCase() === v.itemCode.trim().toLowerCase()
    ) {
      return true;
    }
    if (
      headline &&
      v.headline &&
      headline.trim().toLowerCase() === v.headline.trim().toLowerCase()
    ) {
      return true;
    }
    return false;
  }).sort((a, b) => (b.version || 1) - (a.version || 1));
}

export function findMatchingVaultItem(
  itemCode?: string | null,
  headline?: string | null,
  fileFingerprint?: string | null,
  fileHash?: string | null
): VaultItem | null {
  const vault = getVaultItems();
  
  for (const item of vault) {
    if (fileHash && item.fileHash === fileHash) {
      return item;
    }
    if (fileFingerprint && item.fileFingerprint === fileFingerprint) {
      return item;
    }
    if (
      itemCode &&
      item.itemCode &&
      itemCode.trim().toLowerCase() === item.itemCode.trim().toLowerCase()
    ) {
      return item;
    }
    if (
      headline &&
      item.headline &&
      headline.trim().toLowerCase() === item.headline.trim().toLowerCase()
    ) {
      return item;
    }
  }

  return null;
}

export function deleteVaultItem(id: string): VaultItem[] {
  const vault = getVaultItems().filter((item) => item.id !== id);
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
  } catch (e) {
    console.warn('Failed to delete vault item:', e);
  }
  return vault;
}

// Simple image file fingerprint function (file size + file name + last modified)
export function generateFileFingerprint(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

