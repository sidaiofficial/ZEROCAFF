export const currencyOptions = [
  { code: 'INR', label: 'India · INR', countryCode: 'IN', flag: '🇮🇳', locale: 'en-IN', decimals: 2, symbol: '₹' },
  { code: 'USD', label: 'United States · USD', countryCode: 'US', flag: '🇺🇸', locale: 'en-US', decimals: 2, symbol: '$' },
  { code: 'EUR', label: 'Eurozone · EUR', countryCode: 'EU', flag: '🇪🇺', locale: 'de-DE', decimals: 2, symbol: '€' },
  { code: 'GBP', label: 'United Kingdom · GBP', countryCode: 'GB', flag: '🇬🇧', locale: 'en-GB', decimals: 2, symbol: '£' },
  { code: 'AED', label: 'United Arab Emirates · AED', countryCode: 'AE', flag: '🇦🇪', locale: 'en-AE', decimals: 2, symbol: 'AED' },
  { code: 'SAR', label: 'Saudi Arabia · SAR', countryCode: 'SA', flag: '🇸🇦', locale: 'ar-SA', decimals: 2, symbol: 'SAR' },
  { code: 'CAD', label: 'Canada · CAD', countryCode: 'CA', flag: '🇨🇦', locale: 'en-CA', decimals: 2, symbol: 'CA$' },
  { code: 'AUD', label: 'Australia · AUD', countryCode: 'AU', flag: '🇦🇺', locale: 'en-AU', decimals: 2, symbol: 'A$' },
  { code: 'NZD', label: 'New Zealand · NZD', countryCode: 'NZ', flag: '🇳🇿', locale: 'en-NZ', decimals: 2, symbol: 'NZ$' },
  { code: 'SGD', label: 'Singapore · SGD', countryCode: 'SG', flag: '🇸🇬', locale: 'en-SG', decimals: 2, symbol: 'S$' },
  { code: 'JPY', label: 'Japan · JPY', countryCode: 'JP', flag: '🇯🇵', locale: 'ja-JP', decimals: 0, symbol: '¥' },
  { code: 'CNY', label: 'China · CNY', countryCode: 'CN', flag: '🇨🇳', locale: 'zh-CN', decimals: 2, symbol: '¥' },
  { code: 'KRW', label: 'South Korea · KRW', countryCode: 'KR', flag: '🇰🇷', locale: 'ko-KR', decimals: 0, symbol: '₩' },
  { code: 'CHF', label: 'Switzerland · CHF', countryCode: 'CH', flag: '🇨🇭', locale: 'de-CH', decimals: 2, symbol: 'CHF' },
  { code: 'SEK', label: 'Sweden · SEK', countryCode: 'SE', flag: '🇸🇪', locale: 'sv-SE', decimals: 2, symbol: 'kr' },
  { code: 'BRL', label: 'Brazil · BRL', countryCode: 'BR', flag: '🇧🇷', locale: 'pt-BR', decimals: 2, symbol: 'R$' },
  { code: 'TRY', label: 'Türkiye · TRY', countryCode: 'TR', flag: '🇹🇷', locale: 'tr-TR', decimals: 2, symbol: '₺' },
  { code: 'ILS', label: 'Israel · ILS', countryCode: 'IL', flag: '🇮🇱', locale: 'he-IL', decimals: 2, symbol: '₪' },
  { code: 'ZAR', label: 'South Africa · ZAR', countryCode: 'ZA', flag: '🇿🇦', locale: 'en-ZA', decimals: 2, symbol: 'R' },
] as const;

export type CurrencyCode = (typeof currencyOptions)[number]['code'];

export type ExchangeRateMap = Record<CurrencyCode, number>;

export type ExchangeRateSnapshot = {
  rates: ExchangeRateMap;
  source: string;
  isLive: boolean;
  updatedAt: string | null;
};

// Baseline fallback rates (units of target currency per 1 INR).
// Production automatically refreshes live rates from /api/exchange-rates (open.er-api.com + Frankfurter fallback)
// and stores timestamped snapshots in Supabase `exchange_rates`. Base DB prices remain in INR paise.
export const fallbackFxRates: ExchangeRateMap = {
  INR: 1,
  USD: 0.0119,
  EUR: 0.0109,
  GBP: 0.0093,
  AED: 0.0437,
  SAR: 0.0446,
  CAD: 0.0163,
  AUD: 0.0184,
  NZD: 0.0201,
  SGD: 0.0161,
  JPY: 1.78,
  CNY: 0.0861,
  KRW: 16.4,
  CHF: 0.0104,
  SEK: 0.125,
  BRL: 0.068,
  TRY: 0.415,
  ILS: 0.0435,
  ZAR: 0.214,
};

export function isValidCurrency(code: string | null | undefined): code is CurrencyCode {
  if (!code) return false;
  const upper = code.trim().toUpperCase();
  return currencyOptions.some((item) => item.code === upper);
}

export function getCurrencyMeta(code: CurrencyCode) {
  return currencyOptions.find((item) => item.code === code) ?? currencyOptions[0];
}

export function getCurrencyExponent(code: CurrencyCode): number {
  return getCurrencyMeta(code).decimals;
}

export function convertInrPaiseToMinor(
  inrPaise: number,
  currency: CurrencyCode,
  ratePerInr: number,
): number {
  if (currency === 'INR') return Math.round(inrPaise);
  const inrUnits = inrPaise / 100;
  const convertedUnits = inrUnits * ratePerInr;
  const multiplier = Math.pow(10, getCurrencyExponent(currency));
  return Math.round(convertedUnits * multiplier);
}

export function formatMinorAmount(
  minorAmount: number,
  currency: CurrencyCode,
  overrideLocale?: string,
): string {
  const meta = getCurrencyMeta(currency);
  const divisor = Math.pow(10, meta.decimals);
  const fmtLocale = overrideLocale || meta.locale;
  try {
    return new Intl.NumberFormat(fmtLocale, {
      style: 'currency',
      currency,
      minimumFractionDigits: meta.decimals === 0 ? 0 : 0,
      maximumFractionDigits: meta.decimals,
    }).format(minorAmount / divisor);
  } catch {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: meta.decimals,
    }).format(minorAmount / divisor);
  }
}

export function formatInrPaise(inrPaise: number): string {
  return formatMinorAmount(inrPaise, 'INR', 'en-IN');
}

export function formatPrice(
  priceInr: number,
  currency: CurrencyCode,
  rates: ExchangeRateMap = fallbackFxRates,
  overrideLocale?: string,
): string {
  const rate = rates[currency] ?? fallbackFxRates[currency];
  const minor = convertInrPaiseToMinor(Math.round(priceInr * 100), currency, rate);
  return formatMinorAmount(minor, currency, overrideLocale);
}
