import { PropertyListing, PRESET_LISTINGS, VaultItem } from './types';
import { getVaultItems } from './vault-service';
import { db } from './firebase';
import { collection, doc, setDoc, getDocs } from 'firebase/firestore';

const SAVED_LISTING_KEY = 'vanniejay_listing';
const CUSTOM_CAMPAIGNS_KEY = 'vanniejay_custom_campaigns';

/**
 * Data Service Abstraction Layer with Cloud Firestore Persistence
 * Synchronizes property campaigns to Firebase Firestore database in real-time,
 * with automatic fallback to localStorage for offline usage.
 */
export async function fetchAllListings(): Promise<PropertyListing[]> {
  let customCampaigns: PropertyListing[] = [];

  // Try fetching from Firestore Cloud Database
  try {
    const querySnapshot = await getDocs(collection(db, 'campaigns'));
    const cloudCampaigns: PropertyListing[] = [];
    querySnapshot.forEach((docSnap) => {
      cloudCampaigns.push(docSnap.data() as PropertyListing);
    });
    if (cloudCampaigns.length > 0) {
      return [...cloudCampaigns, ...PRESET_LISTINGS];
    }
  } catch (e) {
    console.warn('Firestore fetch fallback to localStorage:', e);
  }

  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(CUSTOM_CAMPAIGNS_KEY);
      if (saved) {
        customCampaigns = JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse custom campaigns from storage:', e);
    }
  }

  return [...customCampaigns, ...PRESET_LISTINGS];
}

export async function fetchCurrentListing(): Promise<PropertyListing | null> {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(SAVED_LISTING_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse current listing:', e);
    }
  }
  return null;
}

export async function saveCurrentListing(listing: PropertyListing): Promise<void> {
  // Save locally first
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SAVED_LISTING_KEY, JSON.stringify(listing));
      
      const customSaved = localStorage.getItem(CUSTOM_CAMPAIGNS_KEY);
      let list: PropertyListing[] = customSaved ? JSON.parse(customSaved) : [];
      const idx = list.findIndex((item) => item.id === listing.id);
      if (idx >= 0) {
        list[idx] = listing;
      } else if (!listing.id.startsWith('preset-') && !PRESET_LISTINGS.some((p) => p.id === listing.id)) {
        list.unshift(listing);
      }
      localStorage.setItem(CUSTOM_CAMPAIGNS_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn('Failed to save listing to storage:', e);
    }
  }

  // Save to Cloud Firestore
  try {
    const docRef = doc(db, 'campaigns', listing.id);
    await setDoc(docRef, listing, { merge: true });
  } catch (e) {
    console.warn('Could not save to Cloud Firestore (offline or rule restricted):', e);
  }
}

export function createEmptyListing(): PropertyListing {
  return {
    id: `campaign-${Date.now()}`,
    title: 'New Custom Property Campaign',
    headline: '',
    price: '',
    location: '',
    propertyType: 'Apartment',
    bedrooms: '3-Bedroom',
    itemCode: `VJ-${Math.floor(100 + Math.random() * 900)}`,
    description: '',
    businessName: 'VannieJay Marketing Services',
    developerCredit: '',
    photos: [],
    tone: 'Premium & Aspirational',
    targetPlatform: 'All Platforms',
    showPrice: true
  };
}

export async function fetchCampaignVaultItems(): Promise<VaultItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 100));
  return getVaultItems();
}
