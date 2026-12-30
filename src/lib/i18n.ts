import type { CurrencyCode } from '@/lib/currency';

export type LocaleCode =
  | 'en'
  | 'hi'
  | 'es'
  | 'fr'
  | 'de'
  | 'ar'
  | 'zh'
  | 'ja'
  | 'pt'
  | 'ru'
  | 'it'
  | 'ko'
  | 'nl'
  | 'tr'
  | 'he'
  | 'ur'
  | 'bn'
  | 'pa'
  | 'ne'
  | 'si'
  | 'dz'
  | 'dv'
  | 'fa'
  | 'ps'
  | 'id'
  | 'ms'
  | 'vi'
  | 'th'
  | 'fil'
  | 'my'
  | 'km'
  | 'lo'
  | 'mn'
  | 'pl'
  | 'uk'
  | 'cs'
  | 'sk'
  | 'hu'
  | 'ro'
  | 'bg'
  | 'el'
  | 'sv'
  | 'da'
  | 'fi'
  | 'nb'
  | 'is'
  | 'ga'
  | 'ca'
  | 'hr'
  | 'sr'
  | 'bs'
  | 'sl'
  | 'et'
  | 'lv'
  | 'lt'
  | 'sq'
  | 'mk'
  | 'be'
  | 'mt'
  | 'lb'
  | 'hy'
  | 'ka'
  | 'az'
  | 'kk'
  | 'uz'
  | 'tg'
  | 'ky'
  | 'tk'
  | 'sw'
  | 'am'
  | 'so'
  | 'ti'
  | 'mg'
  | 'rw'
  | 'rn'
  | 'af'
  | 'ht'
  | 'sm'
  | 'to'
  | 'fj'
  | 'bi'
  | 'tpi';

export type LocaleOption = {
  code: LocaleCode;
  label: string;
  native: string;
  flag: string;
  countryCode: string;
  countryName: string;
  dir: 'ltr' | 'rtl';
  defaultCurrency: CurrencyCode;
  fullTranslation?: boolean;
};

// 82 languages covering all 195 sovereign countries (15 flagship languages carry full UI translations;
// additional official national languages provide native selection, RTL direction, localized URLs, and BCP-47 formatting with English copy fallback).
export const localeOptions: LocaleOption[] = [
  { code: 'en', label: "English", native: "English", flag: "🇺🇸", countryCode: 'US', countryName: "Global / USA", dir: 'ltr', defaultCurrency: 'USD', fullTranslation: true },
  { code: 'hi', label: "Hindi", native: "हिन्दी", flag: "🇮🇳", countryCode: 'IN', countryName: "India", dir: 'ltr', defaultCurrency: 'INR', fullTranslation: true },
  { code: 'es', label: "Spanish", native: "Español", flag: "🇪🇸", countryCode: 'ES', countryName: "Spain / LatAm", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: true },
  { code: 'fr', label: "French", native: "Français", flag: "🇫🇷", countryCode: 'FR', countryName: "France / Francophone", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: true },
  { code: 'de', label: "German", native: "Deutsch", flag: "🇩🇪", countryCode: 'DE', countryName: "Germany / Austria / Switzerland", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: true },
  { code: 'ar', label: "Arabic", native: "العربية", flag: "🇦🇪", countryCode: 'AE', countryName: "UAE / Middle East / North Africa", dir: 'rtl', defaultCurrency: 'AED', fullTranslation: true },
  { code: 'zh', label: "Chinese", native: "中文", flag: "🇨🇳", countryCode: 'CN', countryName: "China", dir: 'ltr', defaultCurrency: 'CNY', fullTranslation: true },
  { code: 'ja', label: "Japanese", native: "日本語", flag: "🇯🇵", countryCode: 'JP', countryName: "Japan", dir: 'ltr', defaultCurrency: 'JPY', fullTranslation: true },
  { code: 'pt', label: "Portuguese", native: "Português", flag: "🇧🇷", countryCode: 'BR', countryName: "Brazil / Portugal", dir: 'ltr', defaultCurrency: 'BRL', fullTranslation: true },
  { code: 'ru', label: "Russian", native: "Русский", flag: "🇷🇺", countryCode: 'RU', countryName: "Russia / CIS", dir: 'ltr', defaultCurrency: 'RUB', fullTranslation: true },
  { code: 'it', label: "Italian", native: "Italiano", flag: "🇮🇹", countryCode: 'IT', countryName: "Italy / San Marino / Vatican", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: true },
  { code: 'ko', label: "Korean", native: "한국어", flag: "🇰🇷", countryCode: 'KR', countryName: "South Korea / North Korea", dir: 'ltr', defaultCurrency: 'KRW', fullTranslation: true },
  { code: 'nl', label: "Dutch", native: "Nederlands", flag: "🇳🇱", countryCode: 'NL', countryName: "Netherlands / Belgium / Suriname", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: true },
  { code: 'tr', label: "Turkish", native: "Türkçe", flag: "🇹🇷", countryCode: 'TR', countryName: "Türkiye", dir: 'ltr', defaultCurrency: 'TRY', fullTranslation: true },
  { code: 'he', label: "Hebrew", native: "עברית", flag: "🇮🇱", countryCode: 'IL', countryName: "Israel", dir: 'rtl', defaultCurrency: 'ILS', fullTranslation: true },
  { code: 'ur', label: "Urdu", native: "اردو", flag: "🇵🇰", countryCode: 'PK', countryName: "Pakistan", dir: 'rtl', defaultCurrency: 'PKR', fullTranslation: false },
  { code: 'bn', label: "Bengali", native: "বাংলা", flag: "🇧🇩", countryCode: 'BD', countryName: "Bangladesh", dir: 'ltr', defaultCurrency: 'BDT', fullTranslation: false },
  { code: 'pa', label: "Punjabi", native: "ਪੰਜਾਬੀ", flag: "🇮🇳", countryCode: 'IN', countryName: "India / Pakistan", dir: 'ltr', defaultCurrency: 'INR', fullTranslation: false },
  { code: 'ne', label: "Nepali", native: "नेपाली", flag: "🇳🇵", countryCode: 'NP', countryName: "Nepal", dir: 'ltr', defaultCurrency: 'NPR', fullTranslation: false },
  { code: 'si', label: "Sinhala", native: "සිංහල", flag: "🇱🇰", countryCode: 'LK', countryName: "Sri Lanka", dir: 'ltr', defaultCurrency: 'LKR', fullTranslation: false },
  { code: 'dz', label: "Dzongkha", native: "རྫོང་ཁ", flag: "🇧🇹", countryCode: 'BT', countryName: "Bhutan", dir: 'ltr', defaultCurrency: 'BTN', fullTranslation: false },
  { code: 'dv', label: "Dhivehi", native: "ދިވެހި", flag: "🇲🇻", countryCode: 'MV', countryName: "Maldives", dir: 'rtl', defaultCurrency: 'MVR', fullTranslation: false },
  { code: 'fa', label: "Persian", native: "فارسی", flag: "🇮🇷", countryCode: 'IR', countryName: "Iran", dir: 'rtl', defaultCurrency: 'IRR', fullTranslation: false },
  { code: 'ps', label: "Pashto", native: "پښتو", flag: "🇦🇫", countryCode: 'AF', countryName: "Afghanistan", dir: 'rtl', defaultCurrency: 'AFN', fullTranslation: false },
  { code: 'id', label: "Indonesian", native: "Bahasa Indonesia", flag: "🇮🇩", countryCode: 'ID', countryName: "Indonesia", dir: 'ltr', defaultCurrency: 'IDR', fullTranslation: false },
  { code: 'ms', label: "Malay", native: "Bahasa Melayu", flag: "🇲🇾", countryCode: 'MY', countryName: "Malaysia / Brunei", dir: 'ltr', defaultCurrency: 'MYR', fullTranslation: false },
  { code: 'vi', label: "Vietnamese", native: "Tiếng Việt", flag: "🇻🇳", countryCode: 'VN', countryName: "Vietnam", dir: 'ltr', defaultCurrency: 'VND', fullTranslation: false },
  { code: 'th', label: "Thai", native: "ไทย", flag: "🇹🇭", countryCode: 'TH', countryName: "Thailand", dir: 'ltr', defaultCurrency: 'THB', fullTranslation: false },
  { code: 'fil', label: "Filipino", native: "Filipino", flag: "🇵🇭", countryCode: 'PH', countryName: "Philippines", dir: 'ltr', defaultCurrency: 'PHP', fullTranslation: false },
  { code: 'my', label: "Burmese", native: "မြန်မာ", flag: "🇲🇲", countryCode: 'MM', countryName: "Myanmar", dir: 'ltr', defaultCurrency: 'MMK', fullTranslation: false },
  { code: 'km', label: "Khmer", native: "ខ្មែរ", flag: "🇰🇭", countryCode: 'KH', countryName: "Cambodia", dir: 'ltr', defaultCurrency: 'KHR', fullTranslation: false },
  { code: 'lo', label: "Lao", native: "ລາວ", flag: "🇱🇦", countryCode: 'LA', countryName: "Laos", dir: 'ltr', defaultCurrency: 'LAK', fullTranslation: false },
  { code: 'mn', label: "Mongolian", native: "Монгол", flag: "🇲🇳", countryCode: 'MN', countryName: "Mongolia", dir: 'ltr', defaultCurrency: 'MNT', fullTranslation: false },
  { code: 'pl', label: "Polish", native: "Polski", flag: "🇵🇱", countryCode: 'PL', countryName: "Poland", dir: 'ltr', defaultCurrency: 'PLN', fullTranslation: false },
  { code: 'uk', label: "Ukrainian", native: "Українська", flag: "🇺🇦", countryCode: 'UA', countryName: "Ukraine", dir: 'ltr', defaultCurrency: 'UAH', fullTranslation: false },
  { code: 'cs', label: "Czech", native: "Čeština", flag: "🇨🇿", countryCode: 'CZ', countryName: "Czechia", dir: 'ltr', defaultCurrency: 'CZK', fullTranslation: false },
  { code: 'sk', label: "Slovak", native: "Slovenčina", flag: "🇸🇰", countryCode: 'SK', countryName: "Slovakia", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'hu', label: "Hungarian", native: "Magyar", flag: "🇭🇺", countryCode: 'HU', countryName: "Hungary", dir: 'ltr', defaultCurrency: 'HUF', fullTranslation: false },
  { code: 'ro', label: "Romanian", native: "Română", flag: "🇷🇴", countryCode: 'RO', countryName: "Romania / Moldova", dir: 'ltr', defaultCurrency: 'RON', fullTranslation: false },
  { code: 'bg', label: "Bulgarian", native: "Български", flag: "🇧🇬", countryCode: 'BG', countryName: "Bulgaria", dir: 'ltr', defaultCurrency: 'BGN', fullTranslation: false },
  { code: 'el', label: "Greek", native: "Ελληνικά", flag: "🇬🇷", countryCode: 'GR', countryName: "Greece / Cyprus", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'sv', label: "Swedish", native: "Svenska", flag: "🇸🇪", countryCode: 'SE', countryName: "Sweden", dir: 'ltr', defaultCurrency: 'SEK', fullTranslation: false },
  { code: 'da', label: "Danish", native: "Dansk", flag: "🇩🇰", countryCode: 'DK', countryName: "Denmark", dir: 'ltr', defaultCurrency: 'DKK', fullTranslation: false },
  { code: 'fi', label: "Finnish", native: "Suomi", flag: "🇫🇮", countryCode: 'FI', countryName: "Finland", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'nb', label: "Norwegian", native: "Norsk", flag: "🇳🇴", countryCode: 'NO', countryName: "Norway", dir: 'ltr', defaultCurrency: 'NOK', fullTranslation: false },
  { code: 'is', label: "Icelandic", native: "Íslenska", flag: "🇮🇸", countryCode: 'IS', countryName: "Iceland", dir: 'ltr', defaultCurrency: 'ISK', fullTranslation: false },
  { code: 'ga', label: "Irish", native: "Gaeilge", flag: "🇮🇪", countryCode: 'IE', countryName: "Ireland", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'ca', label: "Catalan", native: "Català", flag: "🇦🇩", countryCode: 'AD', countryName: "Andorra", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'hr', label: "Croatian", native: "Hrvatski", flag: "🇭🇷", countryCode: 'HR', countryName: "Croatia", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'sr', label: "Serbian", native: "Српски", flag: "🇷🇸", countryCode: 'RS', countryName: "Serbia / Montenegro", dir: 'ltr', defaultCurrency: 'RSD', fullTranslation: false },
  { code: 'bs', label: "Bosnian", native: "Bosanski", flag: "🇧🇦", countryCode: 'BA', countryName: "Bosnia and Herzegovina", dir: 'ltr', defaultCurrency: 'BAM', fullTranslation: false },
  { code: 'sl', label: "Slovenian", native: "Slovenščina", flag: "🇸🇮", countryCode: 'SI', countryName: "Slovenia", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'et', label: "Estonian", native: "Eesti", flag: "🇪🇪", countryCode: 'EE', countryName: "Estonia", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'lv', label: "Latvian", native: "Latviešu", flag: "🇱🇻", countryCode: 'LV', countryName: "Latvia", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'lt', label: "Lithuanian", native: "Lietuvių", flag: "🇱🇹", countryCode: 'LT', countryName: "Lithuania", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'sq', label: "Albanian", native: "Shqip", flag: "🇦🇱", countryCode: 'AL', countryName: "Albania", dir: 'ltr', defaultCurrency: 'ALL', fullTranslation: false },
  { code: 'mk', label: "Macedonian", native: "Македонски", flag: "🇲🇰", countryCode: 'MK', countryName: "North Macedonia", dir: 'ltr', defaultCurrency: 'MKD', fullTranslation: false },
  { code: 'be', label: "Belarusian", native: "Беларуская", flag: "🇧🇾", countryCode: 'BY', countryName: "Belarus", dir: 'ltr', defaultCurrency: 'BYN', fullTranslation: false },
  { code: 'mt', label: "Maltese", native: "Malti", flag: "🇲🇹", countryCode: 'MT', countryName: "Malta", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'lb', label: "Luxembourgish", native: "Lëtzebuergesch", flag: "🇱🇺", countryCode: 'LU', countryName: "Luxembourg", dir: 'ltr', defaultCurrency: 'EUR', fullTranslation: false },
  { code: 'hy', label: "Armenian", native: "Հայերեն", flag: "🇦🇲", countryCode: 'AM', countryName: "Armenia", dir: 'ltr', defaultCurrency: 'AMD', fullTranslation: false },
  { code: 'ka', label: "Georgian", native: "ქართული", flag: "🇬🇪", countryCode: 'GE', countryName: "Georgia", dir: 'ltr', defaultCurrency: 'GEL', fullTranslation: false },
  { code: 'az', label: "Azerbaijani", native: "Azərbaycan", flag: "🇦🇿", countryCode: 'AZ', countryName: "Azerbaijan", dir: 'ltr', defaultCurrency: 'AZN', fullTranslation: false },
  { code: 'kk', label: "Kazakh", native: "Қазақша", flag: "🇰🇿", countryCode: 'KZ', countryName: "Kazakhstan", dir: 'ltr', defaultCurrency: 'KZT', fullTranslation: false },
  { code: 'uz', label: "Uzbek", native: "Oʻzbek", flag: "🇺🇿", countryCode: 'UZ', countryName: "Uzbekistan", dir: 'ltr', defaultCurrency: 'UZS', fullTranslation: false },
  { code: 'tg', label: "Tajik", native: "Тоҷикӣ", flag: "🇹🇯", countryCode: 'TJ', countryName: "Tajikistan", dir: 'ltr', defaultCurrency: 'TJS', fullTranslation: false },
  { code: 'ky', label: "Kyrgyz", native: "Кыргызча", flag: "🇰🇬", countryCode: 'KG', countryName: "Kyrgyzstan", dir: 'ltr', defaultCurrency: 'KGS', fullTranslation: false },
  { code: 'tk', label: "Turkmen", native: "Türkmençe", flag: "🇹🇲", countryCode: 'TM', countryName: "Turkmenistan", dir: 'ltr', defaultCurrency: 'TMT', fullTranslation: false },
  { code: 'sw', label: "Swahili", native: "Kiswahili", flag: "🇰🇪", countryCode: 'KE', countryName: "Kenya / Tanzania / East Africa", dir: 'ltr', defaultCurrency: 'KES', fullTranslation: false },
  { code: 'am', label: "Amharic", native: "አማርኛ", flag: "🇪🇹", countryCode: 'ET', countryName: "Ethiopia", dir: 'ltr', defaultCurrency: 'ETB', fullTranslation: false },
  { code: 'so', label: "Somali", native: "Soomaali", flag: "🇸🇴", countryCode: 'SO', countryName: "Somalia", dir: 'ltr', defaultCurrency: 'SOS', fullTranslation: false },
  { code: 'ti', label: "Tigrinya", native: "ትግርኛ", flag: "🇪🇷", countryCode: 'ER', countryName: "Eritrea", dir: 'ltr', defaultCurrency: 'ERN', fullTranslation: false },
  { code: 'mg', label: "Malagasy", native: "Malagasy", flag: "🇲🇬", countryCode: 'MG', countryName: "Madagascar", dir: 'ltr', defaultCurrency: 'MGA', fullTranslation: false },
  { code: 'rw', label: "Kinyarwanda", native: "Ikinyarwanda", flag: "🇷🇼", countryCode: 'RW', countryName: "Rwanda", dir: 'ltr', defaultCurrency: 'RWF', fullTranslation: false },
  { code: 'rn', label: "Kirundi", native: "Ikirundi", flag: "🇧🇮", countryCode: 'BI', countryName: "Burundi", dir: 'ltr', defaultCurrency: 'BIF', fullTranslation: false },
  { code: 'af', label: "Afrikaans", native: "Afrikaans", flag: "🇿🇦", countryCode: 'ZA', countryName: "South Africa / Namibia", dir: 'ltr', defaultCurrency: 'ZAR', fullTranslation: false },
  { code: 'ht', label: "Haitian Creole", native: "Kreyòl Ayisyen", flag: "🇭🇹", countryCode: 'HT', countryName: "Haiti", dir: 'ltr', defaultCurrency: 'HTG', fullTranslation: false },
  { code: 'sm', label: "Samoan", native: "Gagana Sāmoa", flag: "🇼🇸", countryCode: 'WS', countryName: "Samoa", dir: 'ltr', defaultCurrency: 'WST', fullTranslation: false },
  { code: 'to', label: "Tongan", native: "Lea faka-Tonga", flag: "🇹🇴", countryCode: 'TO', countryName: "Tonga", dir: 'ltr', defaultCurrency: 'TOP', fullTranslation: false },
  { code: 'fj', label: "Fijian", native: "Vosa Vakaviti", flag: "🇫🇯", countryCode: 'FJ', countryName: "Fiji", dir: 'ltr', defaultCurrency: 'FJD', fullTranslation: false },
  { code: 'bi', label: "Bislama", native: "Bislama", flag: "🇻🇺", countryCode: 'VU', countryName: "Vanuatu", dir: 'ltr', defaultCurrency: 'VUV', fullTranslation: false },
  { code: 'tpi', label: "Tok Pisin", native: "Tok Pisin", flag: "🇵🇬", countryCode: 'PG', countryName: "Papua New Guinea", dir: 'ltr', defaultCurrency: 'PGK', fullTranslation: false },
];

export const LOCALE_CODES: LocaleCode[] = localeOptions.map((l) => l.code);
export const FULL_TRANSLATION_LOCALES: LocaleOption[] = localeOptions.filter((l) => l.fullTranslation);

export function isValidLocale(value: string | null | undefined): value is LocaleCode {
  if (!value) return false;
  return localeOptions.some((item) => item.code === value.trim().toLowerCase());
}

export function safeLocale(value: string | null | undefined): LocaleCode {
  const norm = value?.trim().toLowerCase();
  return isValidLocale(norm) ? norm : 'en';
}

export function getLocaleMeta(code: LocaleCode): LocaleOption {
  return localeOptions.find((l) => l.code === code) ?? localeOptions[0];
}

export function isRtlLocale(code: LocaleCode): boolean {
  return getLocaleMeta(code).dir === 'rtl';
}

export function detectLocaleFromAcceptLanguage(header: string): LocaleCode | null {
  if (!header) return null;
  const parts = header
    .split(',')
    .map((entry) => entry.split(';')[0].trim().toLowerCase());
  for (const tag of parts) {
    if (isValidLocale(tag)) return tag;
    const base = tag.split('-')[0];
    if (isValidLocale(base)) return base;
  }
  return null;
}

export function buildHreflangMap(baseUrl: string, pathname = '/'): Record<string, string> {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const cleanPath = pathname === '/' ? '' : pathname.startsWith('/') ? pathname : `/${pathname}`;
  const out: Record<string, string> = {
    'x-default': `${cleanBase}${cleanPath || '/'}`,
  };
  for (const loc of FULL_TRANSLATION_LOCALES) {
    out[loc.code] = `${cleanBase}/${loc.code}${cleanPath}`;
  }
  return out;
}

const enDict: Record<string, string> = {
  announcement: 'Free shipping across India on orders ₹1,999+ · Worldwide delivery',
  shop: 'Shop', story: 'Our story', ritual: 'The ritual', faq: 'FAQs', contact: 'Contact', account: 'Account', admin: 'Admin',
  heroEyebrow: 'MEET YOUR NEW EVERYDAY RITUAL', heroTitle: 'All the coffee feeling. None of the caffeine.',
  heroText: 'For the moments you love, and the pace you choose. Meet ZEROCAFF — a caffeine-free coffee ritual made to fit beautifully into your day.',
  shopNow: 'Shop ZEROCAFF', discover: 'Discover the ritual', caffeineFree: 'Caffeine-free coffee',
  productTitle: 'The ZEROCAFF collection', productIntro: 'Thoughtfully presented. Choose your everyday format.',
  addToBag: 'Add to bag', viewDetails: 'View details', outOfStock: 'Out of stock', comingSoon: 'Coming soon',
  signature: 'Signature pouch', jar: 'Everyday jar',
  whyTitle: 'Coffee, on your terms.', whyText: 'Keep the ritual. Choose what goes into your cup.',
  point1Title: 'Caffeine-free', point1Text: 'A coffee alternative for people choosing a caffeine-free routine.',
  point2Title: 'Made for your moment', point2Text: 'Enjoy it as part of the morning, an afternoon pause, or an evening wind-down.',
  point3Title: 'A familiar ritual', point3Text: 'Your favourite cup, your preferred preparation, your own pace.',
  storyTitle: 'Say hello to a different kind of coffee moment.', storyText: 'ZEROCAFF is built around a simple idea: the comfort of a coffee ritual should leave room for choice. We are making caffeine-free coffee the centre of the conversation.',
  storyCta: 'Explore the collection', newsletterTitle: 'A good note, now and then.', newsletterText: 'Sign up for product news, new launches and occasional notes from ZEROCAFF.',
  emailPlaceholder: 'Your email address', subscribe: 'Sign me up', consent: 'I agree to receive email updates from ZEROCAFF. I can unsubscribe at any time.',
  footerLine: 'Say no to caffeine. Keep the ritual.', bag: 'Your bag', emptyBag: 'Your bag is taking a quiet moment.',
  subtotal: 'Subtotal', checkout: 'Proceed to checkout', checkoutNote: 'Shipping, taxes, and live currency conversion are calculated securely at checkout.',
  remove: 'Remove', language: 'Language', currency: 'Currency', country: 'Country', fxNote: 'Live conversion at checkout',
  liveFxLabel: 'Live exchange rate', selectorTitle: 'Global Preferences', selectorSubtitle: 'Choose your shipping country, language, and currency.',
  searchPlaceholder: 'Search country, language, or currency...', applyPreferences: 'Apply & continue', autoDetected: 'Auto-detected',
  newsletterSuccess: 'Please check your inbox to confirm your email.', newsletterConfirmed: 'You are subscribed. Welcome to ZEROCAFF.',
  newsletterError: 'We could not complete that request. Please try again.',
  addedToBag: 'Added to your bag', watch: 'Watch',
  reelEyebrow: 'IN MOTION · 20 SEC REEL', reelTitleLead: 'Love coffee?', reelTitleAccent: 'Skip the caffeine.',
  reelDescription: 'A quick look at the ZEROCAFF ritual — crafted in two everyday formats and made to enjoy hot, iced, or topped with velvety foam.',
  reelStatDuration: '20 sec', reelStatDurationLabel: 'Quick reel',
  reelStatFormats: '2 sizes', reelStatFormatsLabel: 'Pouch & jar',
  reelStatServes: '4+ styles', reelStatServesLabel: 'Hot or iced',
  reelCtaFilm: 'Watch the full film', reelBadge: 'Brand reel · 9:16', reelCaption: 'ZEROCAFF in motion',
  reelPlay: 'Play reel', reelPause: 'Pause reel', reelMute: 'Mute reel', reelUnmute: 'Unmute reel', reelReplay: 'Replay reel',
  videoError: 'This video could not be loaded right now. Please try again shortly.',
  filmEyebrow: 'THE BRAND FILM · SIX RECIPES', filmTitleLead: 'Six ways to make it', filmTitleAccent: 'yours.',
  filmDescription: 'Step inside the pouch — from key ingredients and tasting notes to six step-by-step café pours you can craft at home.',
  filmPlayCta: 'Play film · 01:38', filmPlayAria: 'Play the ZEROCAFF brand film and recipe guide',
  filmBadge: '01:38 · FULL HD', filmChaptersHeading: 'Jump to chapter', filmAudioNote: 'Hindi narration · English & Hindi captions',
  chIntro: 'Brand intro', chIngredients: 'Ingredients', chCappuccino: 'Cappuccino', chLatte: 'Latte',
  chMocha: 'Mocha', chIced: 'Iced Coffee', chMacchiato: 'Caramel Macchiato', chMartini: 'Espresso Martini',
  backToCollection: 'Back to collection', inStock: 'In stock', buyNow: 'Buy now · Express checkout',
  shippingEstimate: 'Shipping estimate', freeShipping: 'Free shipping', ingredientsAllergens: 'Ingredients & allergens',
  waysToPrepare: 'Ways to prepare', secureReturns: 'Secure checkout & returns',
  checkoutTitle: 'Complete your order.', continueShopping: 'Continue shopping', orderSummary: 'Order summary',
  shippingLabel: 'Shipping', totalLabel: 'Total', placeCodOrder: 'Place COD order', payLabel: 'Pay',
  contactTitle: 'We are here to help.', sendMessage: 'Send message', sending: 'Sending...',
};

function merge(overrides: Record<string, string>): Record<string, string> {
  return { ...enDict, ...overrides };
}

export const messages: Record<LocaleCode, Record<string, string>> = {
  en: enDict,
  hi: merge({
    announcement: '₹1,999+ के ऑर्डर पर भारत में मुफ़्त शिपिंग · विश्वव्यापी डिलीवरी',
    shop: 'शॉप', story: 'हमारी कहानी', ritual: 'अनुभव', faq: 'सवाल', contact: 'संपर्क', account: 'अकाउंट',
    heroEyebrow: 'आपकी नई रोज़मर्रा की पसंद', heroTitle: 'कॉफी का एहसास। कैफीन बिल्कुल नहीं।',
    heroText: 'अपने पसंदीदा पलों और अपनी पसंद की रफ़्तार के लिए। पेश है ZEROCAFF — कैफीन-फ्री कॉफी का नया अनुभव।',
    shopNow: 'ZEROCAFF खरीदें', discover: 'अनुभव जानें', caffeineFree: 'कैफीन-फ्री कॉफी',
    productTitle: 'ZEROCAFF कलेक्शन', productIntro: 'अपना पसंदीदा पैक चुनें।',
    addToBag: 'बैग में जोड़ें', viewDetails: 'विवरण देखें', outOfStock: 'स्टॉक समाप्त',
    signature: 'सिग्नेचर पाउच', jar: 'डेली जार',
    whyTitle: 'कॉफी, आपकी शर्तों पर।', whyText: 'रिवाज़ वही रखें। कप में क्या है, यह आप चुनें।',
    storyTitle: 'कॉफी के एक अलग पल से मिलिए।', newsletterTitle: 'कभी-कभी एक अच्छी खबर।',
    subscribe: 'सब्सक्राइब करें', bag: 'आपका बैग', subtotal: 'कुल', checkout: 'चेकआउट पर जाएं',
    remove: 'हटाएं', language: 'भाषा', currency: 'मुद्रा', country: 'देश',
    selectorTitle: 'भाषा और मुद्रा', applyPreferences: 'लागू करें', addedToBag: 'आपके बैग में जोड़ दिया गया',
    watch: 'वीडियो देखें', backToCollection: 'कलेक्शन पर लौटें', inStock: 'उपलब्ध',
    shippingEstimate: 'शिपिंग अनुमान', freeShipping: 'मुफ़्त शिपिंग', checkoutTitle: 'अपना ऑर्डर पूरा करें।',
    orderSummary: 'ऑर्डर सारांश', shippingLabel: 'शिपिंग', totalLabel: 'कुल राशि', payLabel: 'भुगतान करें',
  }),
  es: merge({
    announcement: 'Envío gratis en India desde ₹1,999 · Envío mundial',
    shop: 'Tienda', story: 'Historia', ritual: 'El ritual', faq: 'Preguntas', contact: 'Contacto', account: 'Cuenta',
    heroEyebrow: 'TU NUEVO RITUAL DIARIO', heroTitle: 'Todo el placer del café. Sin cafeína.',
    heroText: 'Para los momentos que disfrutas, a tu ritmo. Descubre ZEROCAFF, café sin cafeína.',
    shopNow: 'Comprar ZEROCAFF', discover: 'Descubrir', productTitle: 'La colección ZEROCAFF',
    addToBag: 'Añadir a la bolsa', viewDetails: 'Ver detalles', signature: 'Bolsa insignia', jar: 'Tarro diario',
    whyTitle: 'Café, a tu manera.', bag: 'Tu bolsa', subtotal: 'Subtotal', checkout: 'Ir al pago',
    remove: 'Quitar', language: 'Idioma', currency: 'Moneda', country: 'País',
    selectorTitle: 'Preferencias globales', applyPreferences: 'Aplicar', addedToBag: 'Añadido a tu bolsa',
    backToCollection: 'Volver a la colección', inStock: 'En stock', shippingEstimate: 'Envío estimado',
    freeShipping: 'Envío gratis', checkoutTitle: 'Completa tu pedido.', orderSummary: 'Resumen del pedido',
    shippingLabel: 'Envío', totalLabel: 'Total', payLabel: 'Pagar', contactTitle: 'Estamos aquí para ayudarte.', sendMessage: 'Enviar mensaje',
  }),
  fr: merge({
    announcement: 'Livraison offerte en Inde dès ₹1,999 · Livraison mondiale',
    shop: 'Boutique', story: 'Notre histoire', ritual: 'Le rituel', faq: 'FAQ', contact: 'Contact', account: 'Compte',
    heroEyebrow: 'VOTRE NOUVEAU RITUEL', heroTitle: 'Toute la sensation du café. Sans caféine.',
    heroText: 'Pour les moments que vous aimez, à votre rythme. Découvrez ZEROCAFF sans caféine.',
    shopNow: 'Découvrir ZEROCAFF', discover: 'Découvrir', productTitle: 'La collection ZEROCAFF',
    addToBag: 'Ajouter au panier', viewDetails: 'Voir la fiche', signature: 'Sachet signature', jar: 'Pot quotidien',
    whyTitle: 'Le café, à votre façon.', bag: 'Votre panier', subtotal: 'Sous-total', checkout: 'Passer la commande',
    remove: 'Retirer', language: 'Langue', currency: 'Devise', country: 'Pays',
    selectorTitle: 'Préférences globales', applyPreferences: 'Appliquer', addedToBag: 'Ajouté au panier',
    backToCollection: 'Retour à la collection', inStock: 'En stock', shippingEstimate: 'Livraison estimée',
    freeShipping: 'Livraison offerte', checkoutTitle: 'Finalisez votre commande.', orderSummary: 'Récapitulatif',
    shippingLabel: 'Livraison', totalLabel: 'Total', payLabel: 'Payer', contactTitle: 'Nous sommes là pour vous aider.', sendMessage: 'Envoyer',
  }),
  de: merge({
    announcement: 'Kostenloser Versand in Indien ab ₹1,999 · Weltweite Lieferung',
    shop: 'Shop', story: 'Geschichte', ritual: 'Das Ritual', faq: 'FAQ', contact: 'Kontakt', account: 'Konto',
    heroEyebrow: 'DEIN NEUES RITUAL', heroTitle: 'Das ganze Kaffeegefühl. Ohne Koffein.',
    heroText: 'Für deine Lieblingsmomente und dein eigenes Tempo. Entdecke ZEROCAFF ohne Koffein.',
    shopNow: 'ZEROCAFF kaufen', discover: 'Entdecken', productTitle: 'Die ZEROCAFF Kollektion',
    addToBag: 'In den Warenkorb', viewDetails: 'Details ansehen', signature: 'Signature-Beutel', jar: 'Alltagsglas',
    whyTitle: 'Kaffee, nach deinen Regeln.', bag: 'Warenkorb', subtotal: 'Zwischensumme', checkout: 'Zur Kasse',
    remove: 'Entfernen', language: 'Sprache', currency: 'Währung', country: 'Land',
    selectorTitle: 'Sprache & Währung', applyPreferences: 'Übernehmen', addedToBag: 'In den Warenkorb gelegt',
    backToCollection: 'Zurück zur Kollektion', inStock: 'Auf Lager', shippingEstimate: 'Versandschätzung',
    freeShipping: 'Kostenloser Versand', checkoutTitle: 'Bestellung abschließen.', orderSummary: 'Bestellübersicht',
    shippingLabel: 'Versand', totalLabel: 'Gesamt', payLabel: 'Bezahlen', contactTitle: 'Wir helfen gerne.', sendMessage: 'Nachricht senden',
  }),
  ar: merge({
    announcement: 'شحن مجاني داخل الهند للطلبات فوق ₹1,999 · توصيل عالمي',
    shop: 'المتجر', story: 'قصتنا', ritual: 'الطقوس', faq: 'الأسئلة', contact: 'اتصل بنا', account: 'حسابي',
    heroEyebrow: 'طقسك اليومي الجديد', heroTitle: 'كل متعة القهوة. بدون كافيين.',
    heroText: 'للحظات التي تحبها وبإيقاعك الخاص. اكتشف ZEROCAFF — قهوة خالية من الكافيين.',
    shopNow: 'تسوّق ZEROCAFF', discover: 'اكتشف الطقوس', caffeineFree: 'قهوة خالية من الكافيين',
    productTitle: 'مجموعة ZEROCAFF', productIntro: 'اختر الحجم المناسب ليومك.',
    addToBag: 'أضف إلى الحقيبة', viewDetails: 'عرض التفاصيل', outOfStock: 'نفدت الكمية',
    signature: 'العبوة المميزة', jar: 'البرطمان اليومي',
    whyTitle: 'القهوة بشروطك.', whyText: 'احتفظ بالطقوس واختر ما في كوبك.',
    storyTitle: 'لحظة قهوة مختلفة.', newsletterTitle: 'رسالة جميلة بين حين وآخر.',
    subscribe: 'اشترك الآن', footerLine: 'لا للكافيين. احتفظ بالطقوس.',
    bag: 'حقيبتك', emptyBag: 'حقيبتك فارغة حالياً.', subtotal: 'المجموع الفرعي', checkout: 'إتمام الشراء',
    remove: 'إزالة', language: 'اللغة', currency: 'العملة', country: 'البلد',
    selectorTitle: 'التفضيلات العالمية', selectorSubtitle: 'اختر البلد واللغة والعملة المحلية.',
    applyPreferences: 'تطبيق ومتابعة', addedToBag: 'تمت الإضافة إلى حقيبتك', watch: 'شاهد',
    reelEyebrow: 'في حركة · 20 ثانية', reelTitleLead: 'تحب القهوة؟', reelTitleAccent: 'تخلَّ عن الكافيين.',
    filmEyebrow: 'الفيلم الكامل · 6 وصفات', filmTitleLead: 'ست طرق لصنعها', filmTitleAccent: 'على طريقتك.',
    backToCollection: 'العودة إلى المجموعة', inStock: 'متوفر', buyNow: 'اشترِ الآن',
    shippingEstimate: 'تقدير الشحن', freeShipping: 'شحن مجاني', ingredientsAllergens: 'المكونات ومسببات الحساسية',
    checkoutTitle: 'أكمل طلبك.', orderSummary: 'ملخص الطلب', shippingLabel: 'الشحن', totalLabel: 'الإجمالي',
    payLabel: 'ادفع', contactTitle: 'نحن هنا لمساعدتك.', sendMessage: 'إرسال الرسالة',
  }),
  zh: merge({
    announcement: '印度订单满 ₹1,999 包邮 · 支持全球配送',
    shop: '商店', story: '品牌故事', ritual: '咖啡仪式', faq: '常见问题', contact: '联系我们', account: '账户',
    heroEyebrow: '开启全新的每日仪式', heroTitle: '咖啡的醇香体验。零咖啡因负担。',
    heroText: '献给你热爱的每个时刻。认识 ZEROCAFF — 轻松融入日常的无咖啡因咖啡。',
    shopNow: '选购 ZEROCAFF', discover: '探索仪式', productTitle: 'ZEROCAFF 系列',
    addToBag: '加入购物袋', viewDetails: '查看详情', signature: '经典包装袋', jar: '日常玻璃罐',
    whyTitle: '咖啡，由你定义。', bag: '购物袋', subtotal: '小计', checkout: '前往结账',
    remove: '移除', language: '语言', currency: '货币', country: '国家/地区',
    selectorTitle: '全球偏好设置', applyPreferences: '应用并继续', addedToBag: '已加入购物袋',
    backToCollection: '返回系列', inStock: '有货', shippingEstimate: '运费估算', freeShipping: '免运费',
    checkoutTitle: '完成订单。', orderSummary: '订单摘要', shippingLabel: '运费', totalLabel: '总计', payLabel: '支付',
    contactTitle: '我们随时为您服务。', sendMessage: '发送消息',
  }),
  ja: merge({
    announcement: 'インド国内 ₹1,999以上で送料無料 · 世界中へ配送',
    shop: 'ショップ', story: 'ストーリー', ritual: 'リチュアル', faq: 'よくある質問', contact: 'お問い合わせ', account: 'アカウント',
    heroEyebrow: '新しい毎日のリチュアル', heroTitle: 'コーヒーの心地よさ。カフェインはゼロ。',
    heroText: '好きな瞬間に、自分のペースで。カフェインフリーの ZEROCAFF をご紹介します。',
    shopNow: 'ZEROCAFFを購入', discover: '詳しく見る', productTitle: 'ZEROCAFF コレクション',
    addToBag: 'バッグに追加', viewDetails: '詳細を見る', signature: 'シグネチャーパウチ', jar: 'デイリージャー',
    whyTitle: 'あなたらしいコーヒーを。', bag: 'バッグ', subtotal: '小計', checkout: 'お会計へ',
    remove: '削除', language: '言語', currency: '通貨', country: '国・地域',
    selectorTitle: '地域・言語・通貨設定', applyPreferences: '適用する', addedToBag: 'バッグに追加しました',
    backToCollection: '一覧に戻る', inStock: '在庫あり', shippingEstimate: '送料の目安', freeShipping: '送料無料',
    checkoutTitle: 'ご注文の確定。', orderSummary: '注文概要', shippingLabel: '送料', totalLabel: '合計', payLabel: '支払う',
    contactTitle: 'お気軽にお問い合わせください。', sendMessage: '送信する',
  }),
  pt: merge({
    announcement: 'Frete grátis na Índia acima de ₹1,999 · Entrega mundial',
    shop: 'Loja', story: 'Nossa história', ritual: 'O ritual', faq: 'Perguntas', contact: 'Contato', account: 'Conta',
    heroEyebrow: 'SEU NOVO RITUAL DIÁRIO', heroTitle: 'Todo o prazer do café. Sem cafeína.',
    heroText: 'Para os momentos que você ama, no seu ritmo. Conheça ZEROCAFF sem cafeína.',
    shopNow: 'Comprar ZEROCAFF', discover: 'Descobrir', productTitle: 'A coleção ZEROCAFF',
    addToBag: 'Adicionar à sacola', viewDetails: 'Ver detalhes', signature: 'Bolsa assinatura', jar: 'Pote diário',
    whyTitle: 'Café, do seu jeito.', bag: 'Sua sacola', subtotal: 'Subtotal', checkout: 'Finalizar compra',
    remove: 'Remover', language: 'Idioma', currency: 'Moeda', country: 'País',
    selectorTitle: 'Preferências globais', applyPreferences: 'Aplicar', addedToBag: 'Adicionado à sacola',
    backToCollection: 'Voltar à coleção', inStock: 'Em estoque', shippingEstimate: 'Frete estimado', freeShipping: 'Frete grátis',
    checkoutTitle: 'Finalize seu pedido.', orderSummary: 'Resumo', shippingLabel: 'Frete', totalLabel: 'Total', payLabel: 'Pagar',
    contactTitle: 'Estamos aqui para ajudar.', sendMessage: 'Enviar mensagem',
  }),
  ru: merge({
    announcement: 'Бесплатная доставка по Индии от ₹1,999 · Доставка по миру',
    shop: 'Магазин', story: 'О нас', ritual: 'Ритуал', faq: 'Вопросы', contact: 'Контакты', account: 'Аккаунт',
    heroEyebrow: 'ВАШ НОВЫЙ ЕЖЕДНЕВНЫЙ РИТУАЛ', heroTitle: 'Вся магия кофе. Без кофеина.',
    heroText: 'Для любимых моментов и вашего темпа. ZEROCAFF — кофе без кофеина.',
    shopNow: 'Купить ZEROCAFF', discover: 'Узнать больше', productTitle: 'Коллекция ZEROCAFF',
    addToBag: 'В корзину', viewDetails: 'Подробнее', signature: 'Фирменный пакет', jar: 'Банка на каждый день',
    whyTitle: 'Кофе на ваших условиях.', bag: 'Корзина', subtotal: 'Итого', checkout: 'Оформить заказ',
    remove: 'Удалить', language: 'Язык', currency: 'Валюта', country: 'Страна',
    selectorTitle: 'Региональные настройки', applyPreferences: 'Применить', addedToBag: 'Добавлено в корзину',
    backToCollection: 'Назад к коллекции', inStock: 'В наличии', shippingEstimate: 'Доставка', freeShipping: 'Бесплатно',
    checkoutTitle: 'Оформление заказа.', orderSummary: 'Ваш заказ', shippingLabel: 'Доставка', totalLabel: 'Всего', payLabel: 'Оплатить',
  }),
  it: merge({
    announcement: 'Spedizione gratuita in India oltre ₹1,999 · Spedizione mondiale',
    shop: 'Negozio', story: 'La storia', ritual: 'Il rituale', faq: 'FAQ', contact: 'Contatti', account: 'Account',
    heroEyebrow: 'IL TUO NUOVO RITUALE', heroTitle: 'Tutto il piacere del caffè. Senza caffeina.',
    heroText: 'Per i momenti che ami, al tuo ritmo. Scopri ZEROCAFF senza caffeina.',
    shopNow: 'Acquista ZEROCAFF', discover: 'Scopri', productTitle: 'La collezione ZEROCAFF',
    addToBag: 'Aggiungi al carrello', viewDetails: 'Dettagli', signature: 'Busta signature', jar: 'Vasetto quotidiano',
    whyTitle: 'Il caffè, a modo tuo.', bag: 'Carrello', subtotal: 'Subtotale', checkout: 'Vai alla cassa',
    remove: 'Rimuovi', language: 'Lingua', currency: 'Valuta', country: 'Paese',
    selectorTitle: 'Preferenze globali', applyPreferences: 'Applica', addedToBag: 'Aggiunto al carrello',
    backToCollection: 'Torna alla collezione', inStock: 'Disponibile', shippingEstimate: 'Spedizione', freeShipping: 'Gratuita',
    checkoutTitle: 'Completa il tuo ordine.', orderSummary: 'Riepilogo', shippingLabel: 'Spedizione', totalLabel: 'Totale', payLabel: 'Paga',
  }),
  ko: merge({
    announcement: '인도 ₹1,999 이상 무료 배송 · 전 세계 배송',
    shop: '쇼핑', story: '스토리', ritual: '리추얼', faq: 'FAQ', contact: '문의', account: '계정',
    heroEyebrow: '새로운 데일리 리추얼', heroTitle: '커피의 감성은 그대로. 카페인은 제로.',
    heroText: '당신이 사랑하는 순간을 위한 디카페인 커피, ZEROCAFF를 만나보세요.',
    shopNow: 'ZEROCAFF 구매하기', discover: '더 알아보기', productTitle: 'ZEROCAFF 컬렉션',
    addToBag: '장바구니 담기', viewDetails: '상세 보기', signature: '시그니처 파우치', jar: '데일리 자',
    whyTitle: '나만의 커피 리추얼.', bag: '장바구니', subtotal: '소계', checkout: '결제하기',
    remove: '삭제', language: '언어', currency: '통화', country: '국가',
    selectorTitle: '글로벌 설정', applyPreferences: '적용하기', addedToBag: '장바구니에 담겼습니다',
    backToCollection: '컬렉션으로 돌아가기', inStock: '재고 있음', shippingEstimate: '배송비 예상', freeShipping: '무료 배송',
    checkoutTitle: '주문 완료하기.', orderSummary: '주문 요약', shippingLabel: '배송비', totalLabel: '총합계', payLabel: '결제',
  }),
  nl: merge({
    announcement: 'Gratis verzending in India vanaf ₹1,999 · Wereldwijde levering',
    shop: 'Shop', story: 'Ons verhaal', ritual: 'Het ritueel', faq: 'FAQ', contact: 'Contact', account: 'Account',
    heroEyebrow: 'JOUW NIEUWE RITUEEL', heroTitle: 'Al het koffiegevoel. Zonder cafeïne.',
    heroText: 'Voor de momenten die je liefhebt, op jouw tempo. Ontdek ZEROCAFF.',
    shopNow: 'Shop ZEROCAFF', discover: 'Ontdekken', productTitle: 'De ZEROCAFF collectie',
    addToBag: 'In winkelmand', viewDetails: 'Bekijk details', signature: 'Signature zak', jar: 'Dagelijkse pot',
    whyTitle: 'Koffie, op jouw voorwaarden.', bag: 'Winkelmand', subtotal: 'Subtotaal', checkout: 'Afrekenen',
    remove: 'Verwijderen', language: 'Taal', currency: 'Valuta', country: 'Land',
    selectorTitle: 'Wereldwijde voorkeuren', applyPreferences: 'Toepassen', addedToBag: 'Toegevoegd aan winkelmand',
    backToCollection: 'Terug naar collectie', inStock: 'Op voorraad', shippingEstimate: 'Verzendkosten', freeShipping: 'Gratis verzending',
    checkoutTitle: 'Bestelling afronden.', orderSummary: 'Overzicht', shippingLabel: 'Verzending', totalLabel: 'Totaal', payLabel: 'Betaal',
  }),
  tr: merge({
    announcement: 'Hindistan’da ₹1,999 üzeri ücretsiz kargo · Dünya çapında teslimat',
    shop: 'Mağaza', story: 'Hikayemiz', ritual: 'Ritüel', faq: 'SSS', contact: 'İletişim', account: 'Hesap',
    heroEyebrow: 'YENİ GÜNLÜK RİTÜELİNİZ', heroTitle: 'Kahve keyfi tam. Kafein sıfır.',
    heroText: 'Sevdiğiniz anlar ve kendi temponuz için. Kafeinsiz ZEROCAFF ile tanışın.',
    shopNow: 'ZEROCAFF Satın Al', discover: 'Keşfet', productTitle: 'ZEROCAFF Koleksiyonu',
    addToBag: 'Sepete ekle', viewDetails: 'Detayları gör', signature: 'İmza paket', jar: 'Günlük kavanoz',
    whyTitle: 'Kahve, sizin kurallarınızla.', bag: 'Sepetiniz', subtotal: 'Ara toplam', checkout: 'Ödemeye geç',
    remove: 'Kaldır', language: 'Dil', currency: 'Para birimi', country: 'Ülke',
    selectorTitle: 'Küresel tercihler', applyPreferences: 'Uygula', addedToBag: 'Sepete eklendi',
    backToCollection: 'Koleksiyona dön', inStock: 'Stokta var', shippingEstimate: 'Kargo tahmini', freeShipping: 'Ücretsiz kargo',
    checkoutTitle: 'Siparişi tamamlayın.', orderSummary: 'Sipariş özeti', shippingLabel: 'Kargo', totalLabel: 'Toplam', payLabel: 'Öde',
  }),
  he: merge({
    announcement: 'משלוח חינם בהודו מעל ₹1,999 · משלוחים לכל העולם',
    shop: 'חנות', story: 'הסיפור שלנו', ritual: 'הטקס', faq: 'שאלות', contact: 'צור קשר', account: 'חשבון',
    heroEyebrow: 'הטקס היומי החדש שלך', heroTitle: 'כל חוויית הקפה. בלי הקפאין.',
    heroText: 'לרגעים שאתם אוהבים ובקצב שלכם. הכירו את ZEROCAFF — קפה נטול קפאין.',
    shopNow: 'רכשו ZEROCAFF', discover: 'לגלות את הטקס', caffeineFree: 'קפה נטול קפאין',
    productTitle: 'קולקציית ZEROCAFF', productIntro: 'בחרו את האריזה המתאימה לכם.',
    addToBag: 'הוספה לסל', viewDetails: 'פרטים נוספים', outOfStock: 'אזל מהמלאי',
    signature: 'שקית הדגל', jar: 'צנצנת יומיומית',
    whyTitle: 'קפה, בתנאים שלכם.', bag: 'הסל שלכם', emptyBag: 'הסל שלכם ריק כרגע.',
    subtotal: 'סכום ביניים', checkout: 'מעבר לתשלום', remove: 'הסרה',
    language: 'שפה', currency: 'מטבע', country: 'מדינה',
    selectorTitle: 'העדפות אזוריות', selectorSubtitle: 'בחרו מדינה, שפה ומטבע מקומי.',
    applyPreferences: 'שמירה והמשך', addedToBag: 'נוסף לסל שלך', watch: 'צפייה',
    backToCollection: 'חזרה לקולקציה', inStock: 'במלאי', buyNow: 'קנייה מהירה',
    shippingEstimate: 'הערכת משלוח', freeShipping: 'משלוח חינם', checkoutTitle: 'השלמת ההזמנה.',
    orderSummary: 'סיכום הזמנה', shippingLabel: 'משלוח', totalLabel: 'סה״כ', payLabel: 'תשלום',
    contactTitle: 'אנחנו כאן לעזור.', sendMessage: 'שליחת הודעה',
  }),

  ur: enDict,
  bn: enDict,
  pa: enDict,
  ne: enDict,
  si: enDict,
  dz: enDict,
  dv: enDict,
  fa: enDict,
  ps: enDict,
  id: enDict,
  ms: enDict,
  vi: enDict,
  th: enDict,
  fil: enDict,
  my: enDict,
  km: enDict,
  lo: enDict,
  mn: enDict,
  pl: enDict,
  uk: enDict,
  cs: enDict,
  sk: enDict,
  hu: enDict,
  ro: enDict,
  bg: enDict,
  el: enDict,
  sv: enDict,
  da: enDict,
  fi: enDict,
  nb: enDict,
  is: enDict,
  ga: enDict,
  ca: enDict,
  hr: enDict,
  sr: enDict,
  bs: enDict,
  sl: enDict,
  et: enDict,
  lv: enDict,
  lt: enDict,
  sq: enDict,
  mk: enDict,
  be: enDict,
  mt: enDict,
  lb: enDict,
  hy: enDict,
  ka: enDict,
  az: enDict,
  kk: enDict,
  uz: enDict,
  tg: enDict,
  ky: enDict,
  tk: enDict,
  sw: enDict,
  am: enDict,
  so: enDict,
  ti: enDict,
  mg: enDict,
  rw: enDict,
  rn: enDict,
  af: enDict,
  ht: enDict,
  sm: enDict,
  to: enDict,
  fj: enDict,
  bi: enDict,
  tpi: enDict,
};
