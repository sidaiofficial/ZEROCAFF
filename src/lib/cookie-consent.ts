export type CookieCategory = 'essential' | 'functional' | 'analytics' | 'marketing';

export type CookieConsentPreferences = {
  version: 1;
  essential: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

export const CONSENT_COOKIE_NAME = 'zc-consent-v1';
export const CONSENT_STORAGE_KEY = 'zc-consent-v1';
export const CONSENT_OPEN_EVENT = 'zc-open-cookie-settings';
export const CONSENT_CHANGED_EVENT = 'zc-consent-changed';

export function buildConsentPreferences(
  overrides: Partial<Pick<CookieConsentPreferences, 'functional' | 'analytics' | 'marketing'>>,
): CookieConsentPreferences {
  return {
    version: 1,
    essential: true,
    functional: Boolean(overrides.functional),
    analytics: Boolean(overrides.analytics),
    marketing: Boolean(overrides.marketing),
    updatedAt: new Date().toISOString(),
  };
}

export function isValidConsentObject(raw: unknown): raw is CookieConsentPreferences {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    obj.version === 1 &&
    obj.essential === true &&
    typeof obj.functional === 'boolean' &&
    typeof obj.analytics === 'boolean' &&
    typeof obj.marketing === 'boolean' &&
    typeof obj.updatedAt === 'string'
  );
}

export function hasConsent(category: CookieCategory): boolean {
  if (category === 'essential') return true;
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidConsentObject(parsed)) return false;
    return parsed[category] === true;
  } catch {
    return false;
  }
}

export function openCookieSettings() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CONSENT_OPEN_EVENT));
  }
}
