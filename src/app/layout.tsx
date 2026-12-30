import type { Metadata, Viewport } from 'next';
import { cookies, headers } from 'next/headers';
import { StoreProvider } from '@/components/store-context';
import { getServerCatalog, getServerExchangeRates } from '@/lib/server-data';
import { buildHreflangMap, isRtlLocale, safeLocale } from '@/lib/i18n';
import { isValidCurrency } from '@/lib/currency';
import { siteConfig } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'ZEROCAFF — Caffeine-Free Coffee',
    template: '%s | ZEROCAFF',
  },
  description:
    'Discover ZEROCAFF caffeine-free coffee in a 250 g signature pouch and 100 g everyday jar. Worldwide shipping to 195 countries, 143 currencies with live FX rates, and 82 languages.',
  metadataBase: new URL(siteConfig.url),
  alternates: {
    canonical: '/',
    languages: buildHreflangMap(siteConfig.url, '/'),
  },
  openGraph: {
    title: 'ZEROCAFF — Caffeine-Free Coffee',
    description: 'All the coffee feeling. None of the caffeine. Crafted in India, shipped worldwide.',
    type: 'website',
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [{ url: '/images/zerocaff-pouch-front.webp', width: 1200, height: 1200, alt: 'ZEROCAFF Caffeine-Free Coffee' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ZEROCAFF — Caffeine-Free Coffee',
    description: 'All the coffee feeling. None of the caffeine.',
    images: ['/images/zerocaff-pouch-front.webp'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#11100e',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [headerStore, cookieStore, initialProducts, initialExchangeRates] = await Promise.all([
    headers(),
    cookies(),
    getServerCatalog(),
    getServerExchangeRates(),
  ]);

  const initialLocale = safeLocale(
    headerStore.get('x-zc-locale') || cookieStore.get('zc-locale')?.value || 'en',
  );
  const rawCurr = headerStore.get('x-zc-currency') || cookieStore.get('zc-currency')?.value || 'INR';
  const initialCurrency = isValidCurrency(rawCurr) ? rawCurr : 'INR';
  const initialCountry = (
    headerStore.get('x-zc-country') || cookieStore.get('zc-country')?.value || 'IN'
  )
    .trim()
    .toUpperCase();
  const dir = isRtlLocale(initialLocale) ? 'rtl' : 'ltr';

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.legalEntity,
    url: siteConfig.url,
    logo: `${siteConfig.url}/images/zerocaff-logo.png`,
    contactPoint: {
      '@type': 'ContactPoint',
      email: siteConfig.supportEmail,
      contactType: 'customer service',
    },
  };

  return (
    <html lang={initialLocale} dir={dir}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <StoreProvider
          initialProducts={initialProducts}
          initialExchangeRates={initialExchangeRates}
          initialLocale={initialLocale}
          initialCurrency={initialCurrency}
          initialCountry={initialCountry}
        >
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
