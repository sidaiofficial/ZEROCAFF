import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site';

export function buildSeoMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return {
    title,
    description,
    alternates: { canonical: cleanPath },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: `${siteConfig.url}${cleanPath}`,
      siteName: siteConfig.name,
      type: 'website',
      images: [{ url: '/images/zerocaff-pouch-front.webp', width: 1200, height: 1200, alt: `${siteConfig.name} — ${title}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${siteConfig.name}`,
      description,
      images: ['/images/zerocaff-pouch-front.webp'],
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path}`,
    })),
  };
}
