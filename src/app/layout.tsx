import type { Metadata, Viewport } from 'next';
import { DM_Sans, Playfair_Display } from 'next/font/google';
import { cookies, headers } from 'next/headers';
import { StoreProvider } from '@/components/store-context';
import CookieConsent from '@/components/zc/cookie-consent';
import { CONSENT_COOKIE_NAME, isValidConsentObject, type CookieConsentPreferences } from '@/lib/cookie-consent';
import { getServerCatalog, getServerExchangeRates } from '@/lib/server-data';
import { getLatestPublishedBlogs } from '@/lib/blog/server';
import { buildHreflangMap, isRtlLocale, safeLocale } from '@/lib/i18n';
import { isValidCurrency } from '@/lib/currency';
import { siteConfig } from '@/lib/site';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-playfair-display',
  display: 'swap',
});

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
  themeColor: '#080808',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [headerStore, cookieStore, initialProducts, initialExchangeRates, latestBlogPosts] = await Promise.all([
    headers(),
    cookies(),
    getServerCatalog(),
    getServerExchangeRates(),
    getLatestPublishedBlogs(4),
  ]);
  const initialLatestBlogs = latestBlogPosts.map((b) => ({
    slug: b.slug,
    title: b.title,
    category: b.category,
  }));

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

  let initialConsent: CookieConsentPreferences | null = null;
  const rawConsent = cookieStore.get(CONSENT_COOKIE_NAME)?.value;
  if (rawConsent) {
    try {
      const parsed = JSON.parse(decodeURIComponent(rawConsent)) as unknown;
      if (isValidConsentObject(parsed)) initialConsent = parsed;
    } catch {
      initialConsent = null;
    }
  }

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
    <html lang={initialLocale} dir={dir} className={`${dmSans.variable} ${playfairDisplay.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <StoreProvider
          initialProducts={initialProducts}
          initialLatestBlogs={initialLatestBlogs}
          initialExchangeRates={initialExchangeRates}
          initialLocale={initialLocale}
          initialCurrency={initialCurrency}
          initialCountry={initialCountry}
        >
          {children}
          <CookieConsent initialConsent={initialConsent} />
        </StoreProvider>
      </body>
    </html>
  );
}
