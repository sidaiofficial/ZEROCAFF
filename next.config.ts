import type { NextConfig } from 'next';

const PRIVATE_NO_STORE = [{ key: 'Cache-Control', value: 'private, no-store, max-age=0' }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400, // 31 days for optimized AVIF/WebP image cache
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: '**.supabase.in',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'd3-geo'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // Static media & CDN caching (immutable hashed/versioned assets)
      {
        source: '/videos/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/flags/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000' },
        ],
      },
      // Strict privacy: never cache authenticated, customer, admin, or payment routes in shared caches
      { source: '/admin', headers: PRIVATE_NO_STORE },
      { source: '/admin/:path*', headers: PRIVATE_NO_STORE },
      { source: '/api/admin/:path*', headers: PRIVATE_NO_STORE },
      { source: '/account', headers: PRIVATE_NO_STORE },
      { source: '/account/:path*', headers: PRIVATE_NO_STORE },
      { source: '/api/account/:path*', headers: PRIVATE_NO_STORE },
      { source: '/checkout', headers: PRIVATE_NO_STORE },
      { source: '/api/checkout/:path*', headers: PRIVATE_NO_STORE },
      { source: '/api/privacy/:path*', headers: PRIVATE_NO_STORE },
    ];
  },
};

export default nextConfig;
