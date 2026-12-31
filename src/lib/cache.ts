import { revalidateTag } from 'next/cache';

export const CACHE_TAGS = {
  catalog: 'zc-catalog',
  shipping: 'zc-shipping',
  fx: 'zc-fx',
  blogs: 'zc-blogs',
} as const;

type CacheEntry<T> = {
  data: T;
  expiresAt: number;
};

// Strictly server-side private TTL cache for authenticated admin endpoints.
// Never exposed to shared CDN caches; responses always carry `Cache-Control: private, no-store`.
const adminStore = new Map<string, CacheEntry<unknown>>();

export function getAdminCache<T>(key: string): T | null {
  const entry = adminStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    adminStore.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setAdminCache<T>(key: string, data: T, ttlMs = 30_000): void {
  adminStore.set(key, { data, expiresAt: Date.now() + ttlMs });
}

export function invalidateAdminCache(prefix?: string): void {
  if (!prefix) {
    adminStore.clear();
    return;
  }
  for (const k of adminStore.keys()) {
    if (k.startsWith(prefix)) adminStore.delete(k);
  }
}

export function invalidatePublicCaches(tags: Array<(typeof CACHE_TAGS)[keyof typeof CACHE_TAGS]>): void {
  for (const tag of tags) {
    try {
      revalidateTag(tag, 'max');
    } catch {
      // Safe fallback when invoked outside Next.js request context
    }
  }
}
