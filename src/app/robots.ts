import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin',
          '/account',
          '/cart',
          '/checkout',
          '/order-success',
          '/orders/',
          '/wishlist',
          '/login',
          '/register',
          '/forgot-password',
          '/business/login',
          '/business/register',
          '/business/dashboard',
        ],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
