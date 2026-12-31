import type { MetadataRoute } from 'next';
import { WORLD_195_WITH_SLUGS } from '@/lib/country-slugs';
import { getPublishedBlogs } from '@/lib/blog/server';
import { buildHreflangMap } from '@/lib/i18n';
import { getServerCatalog } from '@/lib/server-data';
import { siteConfig } from '@/lib/site';

// Only publicly indexable routes are included.
// Excluded private/transactional paths: /login, /register, /forgot-password, /account*,
// /cart, /checkout, /order-success, /orders/*, /wishlist, /business/login,
// /business/register, /business/dashboard, /admin*, /api*.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [catalog, blogs] = await Promise.all([
    getServerCatalog(),
    getPublishedBlogs(),
  ]);

  const staticPaths: Array<{
    path: string;
    freq: 'weekly' | 'monthly' | 'yearly';
    priority: number;
    hreflang?: boolean;
  }> = [
    // A. Main Website & Company Information
    { path: '/', freq: 'weekly', priority: 1.0, hreflang: true },
    { path: '/about', freq: 'monthly', priority: 0.8, hreflang: true },
    { path: '/our-story', freq: 'monthly', priority: 0.8, hreflang: true },
    { path: '/mission-vision', freq: 'monthly', priority: 0.7 },
    { path: '/why-zerocaff', freq: 'monthly', priority: 0.8 },
    { path: '/ingredients', freq: 'monthly', priority: 0.8 },
    { path: '/manufacturing', freq: 'monthly', priority: 0.7 },
    { path: '/quality', freq: 'monthly', priority: 0.7 },
    { path: '/certifications', freq: 'monthly', priority: 0.7 },
    { path: '/contact', freq: 'monthly', priority: 0.7, hreflang: true },

    // B. E-Commerce & Public Product Discovery
    { path: '/shop', freq: 'weekly', priority: 0.95, hreflang: true },
    { path: '/shop/coffee', freq: 'weekly', priority: 0.9 },
    { path: '/shop/best-sellers', freq: 'weekly', priority: 0.85 },
    { path: '/shop/new-arrivals', freq: 'weekly', priority: 0.85 },
    { path: '/compare', freq: 'monthly', priority: 0.75 },
    { path: '/collections/bundles', freq: 'weekly', priority: 0.85 },
    { path: '/subscriptions', freq: 'monthly', priority: 0.75 },
    { path: '/blog', freq: 'weekly', priority: 0.85 },

    // D. B2B & Business (public pages only)
    { path: '/business', freq: 'monthly', priority: 0.85 },
    { path: '/business/wholesale', freq: 'monthly', priority: 0.8 },
    { path: '/business/distributor', freq: 'monthly', priority: 0.8 },
    { path: '/business/partner', freq: 'monthly', priority: 0.75 },
    { path: '/business/private-label', freq: 'monthly', priority: 0.75 },
    { path: '/business/export', freq: 'monthly', priority: 0.8 },
    { path: '/business/request-quote', freq: 'monthly', priority: 0.75 },

    // E. Global & International
    { path: '/global', freq: 'monthly', priority: 0.85 },
    { path: '/countries', freq: 'monthly', priority: 0.85 },
    { path: '/shipping', freq: 'monthly', priority: 0.8, hreflang: true },
    { path: '/global/partners', freq: 'monthly', priority: 0.75 },

    // Legal Policies
    { path: '/privacy', freq: 'yearly', priority: 0.4 },
    { path: '/terms', freq: 'yearly', priority: 0.4 },
    { path: '/cookies', freq: 'yearly', priority: 0.4 },
    { path: '/refunds', freq: 'yearly', priority: 0.4 },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((entry) => ({
    url: `${siteConfig.url}${entry.path}`,
    lastModified: now,
    changeFrequency: entry.freq,
    priority: entry.priority,
    ...(entry.hreflang
      ? { alternates: { languages: buildHreflangMap(siteConfig.url, entry.path) } }
      : {}),
  }));

  const productEntries: MetadataRoute.Sitemap = catalog.map((product) => {
    const p = `/product/${product.slug}`;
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

  const countryEntries: MetadataRoute.Sitemap = WORLD_195_WITH_SLUGS.map((country) => ({
    url: `${siteConfig.url}/countries/${country.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.65,
  }));

  const blogEntries: MetadataRoute.Sitemap = blogs.map((post) => ({
    url: `${siteConfig.url}/blog/${post.slug}`,
    lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...staticEntries, ...productEntries, ...blogEntries, ...countryEntries];
}
