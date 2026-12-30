import type { LocaleCode } from '@/lib/i18n';

export type LocalizedText = Partial<Record<LocaleCode, string>>;

export type StoreProduct = {
  id: string;
  dbId?: string;
  slug: string;
  sku: string;
  name: string;
  nameMap?: LocalizedText;
  subtitle: string;
  subtitleMap?: LocalizedText;
  description: string;
  descriptionMap?: LocalizedText;
  ingredients: string;
  ingredientsMap?: LocalizedText;
  netWeight: string;
  netWeightGrams: number;
  priceInr: number | null;
  priceInrPaise: number;
  compareAtInrPaise?: number | null;
  stockQuantity: number;
  image: string;
  secondaryImage?: string;
  images: string[];
  available: boolean;
  badge?: string;
  badgeMap?: LocalizedText;
};

export function pickLocalized(
  value: LocalizedText | string | null | undefined,
  locale: LocaleCode = 'en',
  fallback = '',
): string {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  return value[locale] || value.en || fallback;
}

export const products: StoreProduct[] = [
  {
    id: 'zerocaff-pouch-250g',
    slug: 'zerocaff-pouch-250g',
    sku: 'ZC-POUCH-250G',
    name: 'ZEROCAFF Caffeine-Free Coffee',
    nameMap: {
      en: 'ZEROCAFF Caffeine-Free Coffee',
      hi: 'ZEROCAFF कैफीन-फ्री कॉफी',
      es: 'ZEROCAFF Café Sin Cafeína',
      fr: 'ZEROCAFF Café Sans Caféine',
      de: 'ZEROCAFF Koffeinfreier Kaffee',
      ar: 'ZEROCAFF قهوة خالية من الكافيين',
      zh: 'ZEROCAFF 无咖啡因咖啡',
      ja: 'ZEROCAFF カフェインフリーコーヒー',
      pt: 'ZEROCAFF Café Sem Cafeína',
      ru: 'ZEROCAFF Кофе без кофеина',
      it: 'ZEROCAFF Caffè Senza Caffeina',
      ko: 'ZEROCAFF 디카페인 커피',
      nl: 'ZEROCAFF Cafeïnevrije Koffie',
      tr: 'ZEROCAFF Kafeinsiz Kahve',
      he: 'ZEROCAFF קפה נטול קפאין',
    },
    subtitle: 'The signature stand-up zipper pouch',
    subtitleMap: {
      en: 'The signature stand-up zipper pouch',
      hi: 'सिग्नेचर स्टैंड-अप ज़िपर पाउच',
      es: 'La bolsa insignia con cierre',
      fr: 'Le sachet refermable signature',
      de: 'Der Signature-Standbeutel mit Zipper',
    },
    description:
      'A smooth, full-bodied caffeine-free coffee ritual crafted for mornings, afternoon pauses, and calm evenings. Resealable 250 g pouch designed to keep aroma fresh and prepare effortlessly as cappuccino, latte, mocha, iced coffee, caramel macchiato, or espresso martini.',
    descriptionMap: {
      en: 'A smooth, full-bodied caffeine-free coffee ritual crafted for mornings, afternoon pauses, and calm evenings. Resealable 250 g pouch designed to keep aroma fresh and prepare effortlessly as cappuccino, latte, mocha, iced coffee, caramel macchiato, or espresso martini.',
      hi: 'सुबह, दोपहर और सुकूनभरी शामों के लिए एक स्मूथ और रिच कैफीन-फ्री कॉफी। 250 ग्राम का रीसीलेबल पाउच — कैपुचीनो, लाटे, मोका, आइस्ड कॉफी, कैरामेल मैकियाटो या एस्प्रेसो मार्टिनी के लिए उपयुक्त।',
      es: 'Un ritual suave y con cuerpo sin cafeína para cualquier hora del día. Bolsa resellable de 250 g pensada para cappuccino, latte, mocha, café helado, caramel macchiato o espresso martini.',
      fr: 'Un rituel sans caféine rond et velouté pour chaque moment de la journée. Sachet refermable de 250 g idéal pour cappuccino, latte, mocha, café glacé, caramel macchiato ou espresso martini.',
      de: 'Ein sanftes, vollmundiges koffeinfreies Kaffeeritual für jede Tageszeit. Wiederverschließbarer 250-g-Beutel für Cappuccino, Latte, Mocha, Iced Coffee, Caramel Macchiato oder Espresso Martini.',
    },
    ingredients:
      'Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Allergen information: Contains milk.',
    ingredientsMap: {
      en: 'Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Allergen information: Contains milk.',
      hi: 'चिकोरी रूट एक्सट्रैक्ट, मिल्क प्रोटीन, वैनिलिन, फ्लेवरिंग्स। एलर्जेन जानकारी: इसमें दूध शामिल है।',
      es: 'Extracto de raíz de achicoria, proteína de leche, vainillina, aromas. Alérgenos: Contiene leche.',
      fr: 'Extrait de racine de chicorée, protéines de lait, vanilline, arômes. Allergènes : Contient du lait.',
      de: 'Zichorienwurzelextrakt, Milchprotein, Vanillin, Aromen. Allergene: Enthält Milch.',
    },
    netWeight: '250 g',
    netWeightGrams: 250,
    priceInr: 1999,
    priceInrPaise: 199900,
    compareAtInrPaise: null,
    stockQuantity: 100,
    image: '/images/zerocaff-pouch-front.webp',
    secondaryImage: '/images/zerocaff-pouch-front-back.webp',
    images: ['/images/zerocaff-pouch-front.webp', '/images/zerocaff-pouch-front-back.webp'],
    available: true,
    badge: 'Signature pouch',
    badgeMap: {
      en: 'Signature pouch',
      hi: 'सिग्नेचर पाउच',
      es: 'Bolsa insignia',
      fr: 'Sachet signature',
      de: 'Signature-Beutel',
    },
  },
  {
    id: 'zerocaff-jar-100g',
    slug: 'zerocaff-jar-100g',
    sku: 'ZC-JAR-100G',
    name: 'ZEROCAFF Coffee Jar',
    nameMap: {
      en: 'ZEROCAFF Coffee Jar',
      hi: 'ZEROCAFF कॉफी जार',
      es: 'ZEROCAFF Tarro de Café',
      fr: 'ZEROCAFF Pot de Café',
      de: 'ZEROCAFF Kaffeeglas',
      ar: 'ZEROCAFF برطمان قهوة',
      zh: 'ZEROCAFF 咖啡玻璃罐',
      ja: 'ZEROCAFF コーヒージャー',
      pt: 'ZEROCAFF Pote de Café',
      ru: 'ZEROCAFF Банка кофе',
      it: 'ZEROCAFF Vasetto di Caffè',
      ko: 'ZEROCAFF 커피 자',
      nl: 'ZEROCAFF Koffiepot',
      tr: 'ZEROCAFF Kahve Kavanozu',
      he: 'ZEROCAFF צנצנת קפה',
    },
    subtitle: 'The compact everyday glass jar',
    subtitleMap: {
      en: 'The compact everyday glass jar',
      hi: 'रोज़मर्रा के लिए कॉम्पैक्ट ग्लास जार',
      es: 'El tarro compacto de cada día',
      fr: 'Le pot compact du quotidien',
      de: 'Das kompakte Alltagsglas',
    },
    description:
      'Your countertop-ready 100 g ZEROCAFF jar — ideal for discovering the caffeine-free ritual, desk mornings, or effortless gifting. Tight-fitting lid preserves rich flavour sip after sip.',
    descriptionMap: {
      en: 'Your countertop-ready 100 g ZEROCAFF jar — ideal for discovering the caffeine-free ritual, desk mornings, or effortless gifting. Tight-fitting lid preserves rich flavour sip after sip.',
      hi: 'आपकी किचन या डेस्क के लिए तैयार 100 ग्राम का ZEROCAFF जार — पहली बार आज़माने या गिफ्टिंग के लिए बेहतरीन। एयरटाइट ढक्कन हर कप में ताज़गी बनाए रखता है।',
      es: 'Un formato de 100 g listo para tu cocina o escritorio, perfecto para probar el ritual sin cafeína o regalar.',
      fr: 'Un format de 100 g prêt à poser sur le comptoir ou le bureau, idéal pour découvrir le rituel ou offrir.',
      de: 'Das 100-g-Glas für Küche oder Schreibtisch — ideal zum Kennenlernen oder Verschenken.',
    },
    ingredients:
      'Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Allergen information: Contains milk.',
    ingredientsMap: {
      en: 'Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Allergen information: Contains milk.',
      hi: 'चिकोरी रूट एक्सट्रैक्ट, मिल्क प्रोटीन, वैनिलिन, फ्लेवरिंग्स। एलर्जेन जानकारी: इसमें दूध शामिल है।',
      es: 'Extracto de raíz de achicoria, proteína de leche, vainillina, aromas. Alérgenos: Contiene leche.',
      fr: 'Extrait de racine de chicorée, protéines de lait, vanilline, arômes. Allergènes : Contient du lait.',
      de: 'Zichorienwurzelextrakt, Milchprotein, Vanillin, Aromen. Allergene: Enthält Milch.',
    },
    netWeight: '100 g',
    netWeightGrams: 100,
    priceInr: 799,
    priceInrPaise: 79900,
    compareAtInrPaise: null,
    stockQuantity: 100,
    image: '/images/zerocaff-jar-100g.webp',
    secondaryImage: '/images/zerocaff-pouch-front-back.webp',
    images: ['/images/zerocaff-jar-100g.webp', '/images/zerocaff-pouch-front-back.webp'],
    available: true,
    badge: 'Everyday jar',
    badgeMap: {
      en: 'Everyday jar',
      hi: 'डेली जार',
      es: 'Tarro diario',
      fr: 'Pot quotidien',
      de: 'Alltagsglas',
    },
  },
];
