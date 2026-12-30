import type { MetadataRoute } from 'next';
import { getServerCatalog } from '@/lib/server-data';
import { buildHreflangMap } from '@/lib/i18n';
import { siteConfig } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const catalog = await getServerCatalog();

  const staticPaths = [
    { path: '/', freq: 'weekly' as const, priority: 1 },
    { path: '/contact', freq: 'monthly' as const, priority: 0.6 },
    { path: '/privacy', freq: 'yearly' as const, priority: 0.4 },
    { path: '/terms', freq: 'yearly' as const, priority: 0.4 },
    { path: '/cookies', freq: 'yearly' as const, priority: 0.4 },
    { path: '/shipping', freq: 'monthly' as const, priority: 0.5 },
    { path: '/refunds', freq: 'yearly' as const, priority: 0.4 },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((entry) => ({
    url: `${siteConfig.url}${entry.path}`,
    lastModified: now,
    changeFrequency: entry.freq,
    priority: entry.priority,
    alternates: {
      languages: buildHreflangMap(siteConfig.url, entry.path),
    },
  }));

  const productEntries: MetadataRoute.Sitemap = catalog.map((product) => {
    const p = `/products/${product.slug}`;
    return {
      url: `${siteConfig.url}${p}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: buildHreflangMap(siteConfig.url, p),
      },
    };
  });

  return [...staticEntries, ...productEntries];
}
