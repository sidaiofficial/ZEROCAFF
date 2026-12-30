import type { CurrencyCode } from '@/lib/currency';
import type { LocaleCode } from '@/lib/i18n';

export type CountryOption = {
  code: string;
  name: string;
  flag: string;
  region: string;
  defaultCurrency: CurrencyCode;
  defaultLanguage: LocaleCode;
};

export const supportedCountries: CountryOption[] = [
  { code: 'IN', name: 'India', flag: '🇮🇳', region: 'South Asia', defaultCurrency: 'INR', defaultLanguage: 'en' },
  { code: 'US', name: 'United States', flag: '🇺🇸', region: 'North America', defaultCurrency: 'USD', defaultLanguage: 'en' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'North America', defaultCurrency: 'CAD', defaultLanguage: 'en' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe', defaultCurrency: 'GBP', defaultLanguage: 'en' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', region: 'Middle East', defaultCurrency: 'AED', defaultLanguage: 'ar' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', region: 'Middle East', defaultCurrency: 'SAR', defaultLanguage: 'ar' },
  { code: 'QA', name: 'Qatar', flag: '🇶🇦', region: 'Middle East', defaultCurrency: 'AED', defaultLanguage: 'ar' },
  { code: 'OM', name: 'Oman', flag: '🇴🇲', region: 'Middle East', defaultCurrency: 'AED', defaultLanguage: 'ar' },
  { code: 'BH', name: 'Bahrain', flag: '🇧🇭', region: 'Middle East', defaultCurrency: 'AED', defaultLanguage: 'ar' },
  { code: 'KW', name: 'Kuwait', flag: '🇰🇼', region: 'Middle East', defaultCurrency: 'AED', defaultLanguage: 'ar' },
  { code: 'IL', name: 'Israel', flag: '🇮🇱', region: 'Middle East', defaultCurrency: 'ILS', defaultLanguage: 'he' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'de' },
  { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'fr' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'es' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'it' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'nl' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'nl' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'de' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', region: 'Europe', defaultCurrency: 'CHF', defaultLanguage: 'de' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', region: 'Europe', defaultCurrency: 'SEK', defaultLanguage: 'en' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'en' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'en' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'en' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'pt' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', region: 'Europe', defaultCurrency: 'EUR', defaultLanguage: 'en' },
  { code: 'TR', name: 'Türkiye', flag: '🇹🇷', region: 'Europe & Asia', defaultCurrency: 'TRY', defaultLanguage: 'tr' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺', region: 'Europe & Asia', defaultCurrency: 'USD', defaultLanguage: 'ru' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', region: 'Asia-Pacific', defaultCurrency: 'SGD', defaultLanguage: 'en' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', region: 'Asia-Pacific', defaultCurrency: 'AUD', defaultLanguage: 'en' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', region: 'Asia-Pacific', defaultCurrency: 'NZD', defaultLanguage: 'en' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', region: 'Asia-Pacific', defaultCurrency: 'JPY', defaultLanguage: 'ja' },
  { code: 'CN', name: 'China', flag: '🇨🇳', region: 'Asia-Pacific', defaultCurrency: 'CNY', defaultLanguage: 'zh' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', region: 'Asia-Pacific', defaultCurrency: 'KRW', defaultLanguage: 'ko' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', region: 'Asia-Pacific', defaultCurrency: 'SGD', defaultLanguage: 'en' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', region: 'Asia-Pacific', defaultCurrency: 'SGD', defaultLanguage: 'en' },
  { code: 'HK', name: 'Hong Kong', flag: '🇭🇰', region: 'Asia-Pacific', defaultCurrency: 'SGD', defaultLanguage: 'zh' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', region: 'Latin America', defaultCurrency: 'BRL', defaultLanguage: 'pt' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', region: 'Africa', defaultCurrency: 'ZAR', defaultLanguage: 'en' },
];

export type ShippingZone = {
  id: string;
  code: string;
  name: string;
  countries: string[];
  base_fee_inr_paise: number;
  per_extra_250g_inr_paise: number;
  free_shipping_threshold_inr_paise: number | null;
  estimated_days_min: number;
  estimated_days_max: number;
  duties_note: string;
  cod_available: boolean;
  is_active: boolean;
  sort_order: number;
};

export const defaultShippingZones: ShippingZone[] = [
  {
    id: 'default-in',
    code: 'IN',
    name: 'India (Domestic)',
    countries: ['IN'],
    base_fee_inr_paise: 9900,
    per_extra_250g_inr_paise: 0,
    free_shipping_threshold_inr_paise: 199900,
    estimated_days_min: 2,
    estimated_days_max: 5,
    duties_note: 'MRP is inclusive of GST. Free domestic shipping on orders ₹1,999+.',
    cod_available: true,
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'default-me',
    code: 'ME',
    name: 'Middle East',
    countries: ['AE', 'SA', 'QA', 'OM', 'BH', 'KW', 'IL'],
    base_fee_inr_paise: 149900,
    per_extra_250g_inr_paise: 45000,
    free_shipping_threshold_inr_paise: 999900,
    estimated_days_min: 5,
    estimated_days_max: 9,
    duties_note: 'Zero-rated export from India. Local import duties or VAT may apply on delivery (DAP).',
    cod_available: false,
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'default-apac',
    code: 'APAC',
    name: 'Asia-Pacific',
    countries: ['SG', 'AU', 'NZ', 'JP', 'CN', 'KR', 'MY', 'TH', 'HK'],
    base_fee_inr_paise: 169900,
    per_extra_250g_inr_paise: 50000,
    free_shipping_threshold_inr_paise: 1199900,
    estimated_days_min: 6,
    estimated_days_max: 11,
    duties_note: 'Zero-rated export from India. Local import duties or GST may apply on delivery (DAP).',
    cod_available: false,
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'default-euuk',
    code: 'EUUK',
    name: 'United Kingdom & Europe',
    countries: ['GB', 'DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'SE', 'DK', 'FI', 'IE', 'PT', 'CH', 'NO', 'TR', 'RU'],
    base_fee_inr_paise: 189900,
    per_extra_250g_inr_paise: 55000,
    free_shipping_threshold_inr_paise: 1299900,
    estimated_days_min: 7,
    estimated_days_max: 12,
    duties_note: 'Zero-rated export from India. Local customs duties or VAT may apply on delivery (DAP).',
    cod_available: false,
    is_active: true,
    sort_order: 4,
  },
  {
    id: 'default-americas-africa',
    code: 'NA',
    name: 'Americas & Africa',
    countries: ['US', 'CA', 'BR', 'ZA'],
    base_fee_inr_paise: 219900,
    per_extra_250g_inr_paise: 65000,
    free_shipping_threshold_inr_paise: 1499900,
    estimated_days_min: 7,
    estimated_days_max: 14,
    duties_note: 'Zero-rated export from India. Local import duties or sales tax may apply on delivery (DAP).',
    cod_available: false,
    is_active: true,
    sort_order: 5,
  },
];

export function findShippingZone(countryCode: string, zones: ShippingZone[]): ShippingZone | null {
  const code = countryCode.toUpperCase();
  return zones.find((zone) => zone.is_active && zone.countries.includes(code)) ?? null;
}

export function calculateShippingFeeInrPaise(
  zone: ShippingZone,
  subtotalInrPaise: number,
  totalWeightGrams: number,
): { feeInrPaise: number; qualifiesFreeShipping: boolean; amountToFreeInrPaise: number | null } {
  const threshold = zone.free_shipping_threshold_inr_paise;
  if (threshold !== null && subtotalInrPaise >= threshold) {
    return { feeInrPaise: 0, qualifiesFreeShipping: true, amountToFreeInrPaise: 0 };
  }

  const extraBlocks = Math.max(0, Math.ceil((totalWeightGrams - 250) / 250));
  const feeInrPaise = zone.base_fee_inr_paise + extraBlocks * zone.per_extra_250g_inr_paise;
  const amountToFreeInrPaise =
    threshold !== null ? Math.max(0, threshold - subtotalInrPaise) : null;

  return { feeInrPaise, qualifiesFreeShipping: false, amountToFreeInrPaise };
}

export function formatDeliveryEstimate(zone: ShippingZone): string {
  return `${zone.estimated_days_min}–${zone.estimated_days_max} business days`;
}

export function getCountryMeta(code: string): CountryOption | undefined {
  return supportedCountries.find((c) => c.code === code.toUpperCase());
}

export function getCountryName(code: string): string {
  return getCountryMeta(code)?.name ?? code.toUpperCase();
}
