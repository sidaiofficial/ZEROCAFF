import { WORLD_195_COUNTRIES, type WorldRegion } from '@/lib/admin/countries-195';
import type { CurrencyCode } from '@/lib/currency';
import { localeOptions, type LocaleCode } from '@/lib/i18n';
import { getCountryMeta } from '@/lib/shipping';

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

export const LOCALE_FLAG_CODES: Record<LocaleCode, string> = Object.fromEntries(
  localeOptions.map((l) => [l.code, l.countryCode.toLowerCase()]),
) as Record<LocaleCode, string>;

export const worldSelectorCountries: WorldSelectorCountry[] = [...WORLD_195_COUNTRIES]
  .map((c) => {
    const code = c.code.toUpperCase();
    const shippingMeta = getCountryMeta(code);
    return {
      code,
      iso3: c.iso3,
      name: c.name,
      region: c.region,
      flagUrl: c.flagUrl,
      officialCurrencyCode: c.currencyCode.toUpperCase(),
      officialCurrencySymbol: c.currencySymbol,
      displayCurrency: shippingMeta?.defaultCurrency ?? 'USD',
      defaultLanguage: shippingMeta?.defaultLanguage ?? 'en',
      inActiveShippingZone: Boolean(shippingMeta),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const WORLD_SELECTOR_MAP = new Map(worldSelectorCountries.map((c) => [c.code, c]));

export function getWorldSelectorCountry(code: string | null | undefined): WorldSelectorCountry | undefined {
  if (!code) return undefined;
  return WORLD_SELECTOR_MAP.get(code.trim().toUpperCase());
}
