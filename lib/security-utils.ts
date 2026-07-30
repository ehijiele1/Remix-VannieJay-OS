/**
 * Security and Input Sanitization Utilities
 * Ground-up protection against XSS, input injection, and payload overflow
 */

export function sanitizeInput(str: string | null | undefined, maxLength: number = 2000): string {
  if (!str) return '';
  
  // Remove script tags and inline event handlers
  let cleaned = String(str)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');

  // Trim whitespace and enforce length boundaries
  cleaned = cleaned.trim();
  if (cleaned.length > maxLength) {
    cleaned = cleaned.substring(0, maxLength);
  }

  return cleaned;
}

export function sanitizeListing<T extends Record<string, any>>(listing: T): T {
  if (!listing || typeof listing !== 'object') return listing;

  const sanitized: Record<string, any> = { ...listing };

  const stringFields = [
    'title',
    'headline',
    'price',
    'location',
    'propertyType',
    'bedrooms',
    'itemCode',
    'description',
    'businessName',
    'developerCredit',
    'tone',
    'targetPlatform'
  ];

  stringFields.forEach((field) => {
    if (typeof sanitized[field] === 'string') {
      sanitized[field] = sanitizeInput(sanitized[field], field === 'description' ? 5000 : 500);
    }
  });

  if (Array.isArray(sanitized.photos)) {
    sanitized.photos = sanitized.photos.slice(0, 10).map((photo: string) => {
      if (typeof photo === 'string' && photo.startsWith('data:image/')) {
        return photo; // Keep safe data URIs
      }
      return sanitizeInput(photo, 1000);
    });
  }

  return sanitized as T;
}

export function validateApiPayload(body: any): { isValid: boolean; error?: string } {
  if (!body || typeof body !== 'object') {
    return { isValid: false, error: 'Invalid JSON request payload.' };
  }

  // Prevent gigantic payload attacks (e.g. > 15MB)
  const jsonString = JSON.stringify(body);
  if (jsonString.length > 15 * 1024 * 1024) {
    return { isValid: false, error: 'Payload size exceeds maximum allowed boundary (15MB).' };
  }

  return { isValid: true };
}
