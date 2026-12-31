export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;

export function cleanText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export const MIN_PASSWORD_LENGTH = 8;

export function isValidEmail(email: string): boolean {
  return email.length > 3 && email.length <= 254 && EMAIL_REGEX.test(email);
}

export function validateInternationalPhone(
  dialCode: string,
  nationalNumber: string,
): { ok: true; e164: string } | { ok: false; error: string } {
  const cleanDial = dialCode.replace(/[^\d]/g, '');
  const digits = nationalNumber.replace(/[^\d]/g, '');
  if (!cleanDial || cleanDial.length > 4) {
    return { ok: false, error: 'Please select a valid country calling code.' };
  }
  if (!digits) {
    return { ok: false, error: 'Phone number is required.' };
  }
  if (digits.length < 6 || digits.length > 14) {
    return { ok: false, error: 'Please enter a valid phone number (6–14 digits).' };
  }
  if (cleanDial.length + digits.length > 15) {
    return { ok: false, error: 'Combined country code and phone number exceeds 15 digits.' };
  }
  return { ok: true, e164: `+${cleanDial}${digits}` };
}

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function isValidSlug(value: string): boolean {
  return value.length >= 2 && value.length <= 96 && SLUG_REGEX.test(value);
}

export function sanitizeRedirectPath(input: string | null | undefined, fallback = '/account'): string {
  if (!input || !input.startsWith('/') || input.startsWith('//') || input.includes('\\')) {
    return fallback;
  }
  return input;
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export type AddressInput = {
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  countryCode: string;
  isDefault?: boolean;
};

export function validateAddress(raw: unknown): { ok: true; data: AddressInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Shipping address is required.' };
  }
  const input = raw as Record<string, unknown>;
  const fullName = cleanText(input.fullName, 120);
  const phone = cleanText(input.phone, 32);
  const line1 = cleanText(input.line1, 180);
  const line2 = cleanText(input.line2, 180);
  const city = cleanText(input.city, 100);
  const state = cleanText(input.state, 100);
  const postalCode = cleanText(input.postalCode, 24);
  const countryCode = cleanText(input.countryCode, 2).toUpperCase();
  const label = cleanText(input.label, 40) || 'Home';
  const isDefault = Boolean(input.isDefault);

  if (fullName.length < 2) return { ok: false, error: 'Please enter the recipient full name.' };
  if (phone.replace(/\D/g, '').length < 7) return { ok: false, error: 'Please enter a valid contact phone number.' };
  if (line1.length < 4) return { ok: false, error: 'Please enter your street address.' };
  if (city.length < 2) return { ok: false, error: 'Please enter your city.' };
  if (postalCode.length < 3) return { ok: false, error: 'Please enter your postal or ZIP code.' };
  if (!COUNTRY_CODE_REGEX.test(countryCode)) return { ok: false, error: 'Please select a valid destination country.' };

  return {
    ok: true,
    data: { label, fullName, phone, line1, line2, city, state, postalCode, countryCode, isDefault },
  };
}

export const ORDER_STATUSES = [
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function isValidOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isValidImageUrl(url: string): boolean {
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function csvCell(value: unknown): string {
  const str = String(value ?? '');
  // Neutralize formula injection in spreadsheet tools
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}
