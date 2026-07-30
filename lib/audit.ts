import { PlatformCaptions, PropertyListing } from './types';

export type AuditStatus = 'pass' | 'warn' | 'fail';

export interface AuditItem {
  id: string;
  label: string;
  status: AuditStatus;
  detail: string;
  jumpTo?: 'input' | 'pictures' | 'video' | 'captions';
}

export function computeAuditItems(
  listing: PropertyListing,
  captions: PlatformCaptions,
  hasCustomLogo: boolean
): AuditItem[] {
  const items: AuditItem[] = [];

  items.push(
    listing.photos.length > 0
      ? {
          id: 'photos',
          label: 'Property photos',
          status: 'pass',
          detail: `${listing.photos.length} photo${listing.photos.length === 1 ? '' : 's'} added.`,
        }
      : {
          id: 'photos',
          label: 'Property photos',
          status: 'fail',
          detail: 'No photos yet — pictures and video reels need at least one.',
          jumpTo: 'input',
        }
  );

  items.push(
    listing.headline?.trim()
      ? {
          id: 'headline',
          label: 'Marketing headline',
          status: 'pass',
          detail: listing.headline,
        }
      : {
          id: 'headline',
          label: 'Marketing headline',
          status: 'fail',
          detail: 'No headline set — this appears on every generated asset.',
          jumpTo: 'input',
        }
  );

  if (listing.showPrice && !listing.price) {
    items.push({
      id: 'price',
      label: 'Price display',
      status: 'warn',
      detail: 'Price display is on, but no price is set — the price line will be blank.',
      jumpTo: 'input',
    });
  } else {
    items.push({
      id: 'price',
      label: 'Price display',
      status: 'pass',
      detail: listing.showPrice ? `Showing ${listing.price}` : 'Price hidden intentionally ("DM for Price").',
    });
  }

  items.push(
    listing.itemCode?.trim()
      ? { id: 'itemCode', label: 'Item / reference code', status: 'pass', detail: listing.itemCode }
      : {
          id: 'itemCode',
          label: 'Item / reference code',
          status: 'warn',
          detail: 'No item code set — optional, but useful for WhatsApp catalogue consistency.',
          jumpTo: 'input',
        }
  );

  items.push(
    listing.developerCredit?.trim()
      ? {
          id: 'developerCredit',
          label: 'Developer / client credit',
          status: 'pass',
          detail: `Marketed for ${listing.developerCredit}.`,
        }
      : {
          id: 'developerCredit',
          label: 'Developer / client credit',
          status: 'warn',
          detail: 'No developer credited — will fall back to "Marketed by VannieJay Business Services".',
          jumpTo: 'input',
        }
  );

  items.push(
    hasCustomLogo
      ? { id: 'logo', label: 'Business logo', status: 'pass', detail: 'Custom VannieJay logo is set and will be watermarked onto assets.' }
      : {
          id: 'logo',
          label: 'Business logo',
          status: 'warn',
          detail: 'Using the default placeholder logo — upload your real logo from Settings before publishing.',
        }
  );

  items.push(
    captions?.linkedin || captions?.instagram
      ? { id: 'captions', label: 'Captions & hashtags', status: 'pass', detail: 'Marketing copy has been generated for this listing.' }
      : {
          id: 'captions',
          label: 'Captions & hashtags',
          status: 'fail',
          detail: 'No captions generated yet — click Generate Marketing Assets first.',
          jumpTo: 'input',
        }
  );

  return items;
}

export function summarizeAudit(items: AuditItem[]) {
  const fails = items.filter((i) => i.status === 'fail').length;
  const warns = items.filter((i) => i.status === 'warn').length;
  const passes = items.filter((i) => i.status === 'pass').length;
  const readyToPublish = fails === 0;
  return { fails, warns, passes, total: items.length, readyToPublish };
}
