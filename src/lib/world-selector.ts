import { WORLD_195_COUNTRIES, type WorldRegion } from '@/lib/admin/countries-195';
import { isValidCurrency, type CurrencyCode } from '@/lib/currency';
import { isValidLocale, type LocaleCode } from '@/lib/i18n';
import { supportedCountries } from '@/lib/shipping';

export type WorldSelectorCountry = {
  code: string;
  iso3: string;
  name: string;
  region: WorldRegion;
  flagUrl: string;
  officialCurrencyCode: string;
  officialCurrencySymbol: string;
  displayCurrency: CurrencyCode;
  defaultLanguage: LocaleCode;
  inActiveShippingZone: boolean;
};

const ACTIVE_SHIPPING_SET = new Set(supportedCountries.map((c) => c.code.toUpperCase()));
const ACTIVE_COUNTRY_MAP = new Map(supportedCountries.map((c) => [c.code.toUpperCase(), c]));

export const LOCALE_FLAG_CODES: Record<LocaleCode, string> = {
  en: 'us',
  hi: 'in',
  es: 'es',
  fr: 'fr',
  de: 'de',
  ar: 'ae',
  zh: 'cn',
  ja: 'jp',
  pt: 'br',
  ru: 'ru',
  it: 'it',
  ko: 'kr',
  nl: 'nl',
  tr: 'tr',
  he: 'il',
};

export const worldSelectorCountries: WorldSelectorCountry[] = [...WORLD_195_COUNTRIES]
  .map((c) => {
    const code = c.code.toUpperCase();
    const active = ACTIVE_COUNTRY_MAP.get(code);
    const officialCurr = c.currencyCode.toUpperCase();
    const displayCurrency: CurrencyCode = active
      ? active.defaultCurrency
      : isValidCurrency(officialCurr)
        ? officialCurr
        : 'USD';
    const defaultLanguage: LocaleCode = active
      ? active.defaultLanguage
      : isValidLocale(c.defaultLanguage)
        ? c.defaultLanguage
        : 'en';

    return {
      code,
      iso3: c.iso3,
      name: c.name,
      region: c.region,
      flagUrl: c.flagUrl,
      officialCurrencyCode: officialCurr,
      officialCurrencySymbol: c.currencySymbol,
      displayCurrency,
      defaultLanguage,
      inActiveShippingZone: ACTIVE_SHIPPING_SET.has(code),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const WORLD_SELECTOR_MAP = new Map(worldSelectorCountries.map((c) => [c.code, c]));

export function getWorldSelectorCountry(code: string | null | undefined): WorldSelectorCountry | undefined {
  if (!code) return undefined;
  return WORLD_SELECTOR_MAP.get(code.trim().toUpperCase());
}
