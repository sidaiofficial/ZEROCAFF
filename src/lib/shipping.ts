import { WORLD_195_COUNTRIES } from '@/lib/admin/countries-195';
import { COUNTRY_OFFICIAL_LANGUAGE } from '@/lib/country-locales';
import { isValidCurrency, type CurrencyCode } from '@/lib/currency';
import { isValidLocale, type LocaleCode } from '@/lib/i18n';

export type CountryOption = {
  code: string;
  iso3: string;
  name: string;
  flag: string;
  flagUrl: string;
  region: string;
  defaultCurrency: CurrencyCode;
  defaultLanguage: LocaleCode;
};

function codeToEmojiFlag(code: string): string {
  return [...code.toUpperCase()]
    .map((ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)))
    .join('');
}

// All 195 sovereign countries (193 UN Member States + Holy See + State of Palestine).
export const supportedCountries: CountryOption[] = [...WORLD_195_COUNTRIES]
  .map((c) => {
    const code = c.code.toUpperCase();
    const overrideLang = COUNTRY_OFFICIAL_LANGUAGE[code];
    const defaultLanguage: LocaleCode =
      overrideLang ?? (isValidLocale(c.defaultLanguage) ? c.defaultLanguage : 'en');
    const defaultCurrency: CurrencyCode = isValidCurrency(c.currencyCode) ? c.currencyCode : 'USD';

    return {
      code,
      iso3: c.iso3,
      name: c.name,
      flag: codeToEmojiFlag(code),
      flagUrl: c.flagUrl,
      region: c.region,
      defaultCurrency,
      defaultLanguage,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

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

const MIDDLE_EAST_CODES = new Set([
  'AE', 'BH', 'IL', 'IQ', 'IR', 'JO', 'KW', 'LB', 'OM', 'PS', 'QA', 'SA', 'SY', 'YE',
]);

const zoneBuckets = {
  IN: [] as string[],
  ME: [] as string[],
  EUUK: [] as string[],
  APAC: [] as string[],
  NA: [] as string[],
  SA: [] as string[],
  AF: [] as string[],
};

for (const c of WORLD_195_COUNTRIES) {
  const code = c.code.toUpperCase();
  if (code === 'IN') zoneBuckets.IN.push(code);
  else if (MIDDLE_EAST_CODES.has(code)) zoneBuckets.ME.push(code);
  else if (code === 'CY' || c.region === 'Europe') zoneBuckets.EUUK.push(code);
  else if (c.region === 'Asia' || c.region === 'Oceania') zoneBuckets.APAC.push(code);
  else if (c.region === 'North America & Caribbean') zoneBuckets.NA.push(code);
  else if (c.region === 'South America') zoneBuckets.SA.push(code);
  else if (c.region === 'Africa') zoneBuckets.AF.push(code);
}

// 7 non-overlapping regional zones covering all 195 sovereign countries (1 + 14 + 45 + 46 + 23 + 12 + 54 = 195).
export const defaultShippingZones: ShippingZone[] = [
  {
    id: 'default-in',
    code: 'IN',
    name: 'India (Domestic)',
    countries: zoneBuckets.IN,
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
    countries: zoneBuckets.ME,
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
    name: 'Asia-Pacific & Oceania',
    countries: zoneBuckets.APAC,
    base_fee_inr_paise: 169900,
    per_extra_250g_inr_paise: 50000,
    free_shipping_threshold_inr_paise: 1199900,
    estimated_days_min: 6,
    estimated_days_max: 12,
    duties_note: 'Zero-rated export from India. Local import duties or GST may apply on delivery (DAP).',
    cod_available: false,
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'default-euuk',
    code: 'EUUK',
    name: 'United Kingdom & Europe',
    countries: zoneBuckets.EUUK,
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
    id: 'default-na',
    code: 'NA',
    name: 'North America & Caribbean',
    countries: zoneBuckets.NA,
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
  {
    id: 'default-sa',
    code: 'SA',
    name: 'South America',
    countries: zoneBuckets.SA,
    base_fee_inr_paise: 239900,
    per_extra_250g_inr_paise: 70000,
    free_shipping_threshold_inr_paise: 1599900,
    estimated_days_min: 10,
    estimated_days_max: 18,
    duties_note: 'Zero-rated export from India. Local import duties or customs taxes may apply on delivery (DAP).',
    cod_available: false,
    is_active: true,
    sort_order: 6,
  },
  {
    id: 'default-af',
    code: 'AF',
    name: 'Africa',
    countries: zoneBuckets.AF,
    base_fee_inr_paise: 229900,
    per_extra_250g_inr_paise: 70000,
    free_shipping_threshold_inr_paise: 1599900,
    estimated_days_min: 9,
    estimated_days_max: 16,
    duties_note: 'Zero-rated export from India. Local import duties or VAT may apply on delivery (DAP).',
    cod_available: false,
    is_active: true,
    sort_order: 7,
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

const COUNTRY_MAP = new Map(supportedCountries.map((c) => [c.code, c]));

export function getCountryMeta(code: string): CountryOption | undefined {
  return COUNTRY_MAP.get(code.trim().toUpperCase());
}

export function getCountryName(code: string): string {
  return getCountryMeta(code)?.name ?? code.toUpperCase();
}
