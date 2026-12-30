import type { LocaleCode } from '@/lib/i18n';

const BCP47_MAP: Record<LocaleCode, string> = {
  en: 'en-US',
  hi: 'hi-IN',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  ar: 'ar-AE',
  zh: 'zh-CN',
  ja: 'ja-JP',
  pt: 'pt-BR',
  ru: 'ru-RU',
  it: 'it-IT',
  ko: 'ko-KR',
  nl: 'nl-NL',
  tr: 'tr-TR',
  he: 'he-IL',
};

export function getBcp47Locale(locale: LocaleCode): string {
  return BCP47_MAP[locale] || 'en-US';
}

export function formatIntlNumber(value: number, locale: LocaleCode): string {
  try {
    return new Intl.NumberFormat(getBcp47Locale(locale)).format(value);
  } catch {
    return String(value);
  }
}

export function formatIntlDate(
  value: string | Date,
  locale: LocaleCode,
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' },
): string {
  try {
    const date = typeof value === 'string' ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat(getBcp47Locale(locale), options).format(date);
  } catch {
    return String(value);
  }
}

export function formatIntlWeight(grams: number, locale: LocaleCode): string {
  return `${formatIntlNumber(grams, locale)} g`;
}
