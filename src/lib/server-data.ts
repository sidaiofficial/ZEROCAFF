import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { products as fallbackProducts, pickLocalized, type LocalizedText, type StoreProduct } from '@/lib/catalog';
import {
  currencyOptions,
  fallbackFxRates,
  type CurrencyCode,
  type ExchangeRateMap,
  type ExchangeRateSnapshot,
} from '@/lib/currency';
import { CACHE_TAGS } from '@/lib/cache';
import { fetchLiveFxRates } from '@/lib/fx-sync';
import { defaultShippingZones, type ShippingZone } from '@/lib/shipping';

function createPublicReadClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

type DbProductRow = {
  id: string;
  slug: string;
  sku?: string | null;
  name: LocalizedText | string;
  subtitle?: LocalizedText | string | null;
  description?: LocalizedText | string | null;
  ingredients?: LocalizedText | string | null;
  badge?: LocalizedText | string | null;
  net_weight_g: number;
  price_inr_paise: number;
  compare_at_inr_paise?: number | null;
  stock_quantity: number;
  image_urls: string[] | null;
  is_active: boolean;
};

export function mapDbProductToStoreProduct(row: DbProductRow): StoreProduct {
  const images =
    Array.isArray(row.image_urls) && row.image_urls.length > 0
      ? row.image_urls
      : ['/images/zerocaff-pouch-front.webp'];
  const nameMap = typeof row.name === 'object' && row.name ? row.name : { en: String(row.name) };
  const subtitleMap = typeof row.subtitle === 'object' && row.subtitle ? row.subtitle : undefined;
  const descriptionMap = typeof row.description === 'object' && row.description ? row.description : undefined;
  const ingredientsMap = typeof row.ingredients === 'object' && row.ingredients ? row.ingredients : undefined;
  const badgeMap = typeof row.badge === 'object' && row.badge ? row.badge : undefined;
  const pricePaise = Number(row.price_inr_paise);

  return {
    id: row.slug,
    dbId: row.id,
    slug: row.slug,
    sku: row.sku || row.slug.toUpperCase(),
    name: pickLocalized(row.name, 'en', row.slug),
    nameMap,
    subtitle: pickLocalized(row.subtitle, 'en', ''),
    subtitleMap,
    description: pickLocalized(row.description, 'en', ''),
    descriptionMap,
    ingredients: pickLocalized(
      row.ingredients,
      'en',
      'Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Contains milk.',
    ),
    ingredientsMap,
    netWeight: `${row.net_weight_g} g`,
    netWeightGrams: Number(row.net_weight_g),
    priceInr: pricePaise / 100,
    priceInrPaise: pricePaise,
    compareAtInrPaise: row.compare_at_inr_paise ? Number(row.compare_at_inr_paise) : null,
    stockQuantity: Number(row.stock_quantity ?? 0),
    image: images[0],
    secondaryImage: images[1],
    images,
    available: Boolean(row.is_active) && Number(row.stock_quantity ?? 0) > 0,
    badge: pickLocalized(row.badge, 'en', ''),
    badgeMap,
  };
}

async function fetchCatalogUncached(): Promise<StoreProduct[]> {
  const client = createPublicReadClient();
  if (!client) return fallbackProducts;

  try {
    const { data, error } = await client
      .from('products')
      .select(
        'id, slug, sku, name, subtitle, description, ingredients, badge, net_weight_g, price_inr_paise, compare_at_inr_paise, stock_quantity, image_urls, is_active',
      )
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) return fallbackProducts;
    return (data as unknown as DbProductRow[]).map(mapDbProductToStoreProduct);
  } catch {
    return fallbackProducts;
  }
}

export const getServerCatalog = unstable_cache(fetchCatalogUncached, ['zc-public-catalog'], {
  revalidate: 300,
  tags: [CACHE_TAGS.catalog],
});

export async function getServerProductBySlug(slug: string): Promise<StoreProduct | null> {
  const catalog = await getServerCatalog();
  return catalog.find((item) => item.slug === slug) ?? null;
}

async function fetchExchangeRatesUncached(): Promise<ExchangeRateSnapshot> {
  const client = createPublicReadClient();
  if (client) {
    try {
      const nowIso = new Date().toISOString();
      const { data, error } = await client
        .from('exchange_rates')
        .select('currency_code, units_per_inr, source, effective_at, expires_at')
        .gt('expires_at', nowIso);

      if (!error && data && data.length > 0) {
        const rates: ExchangeRateMap = { ...fallbackFxRates };
        let source = 'fx_cache';
        let updatedAt: string | null = null;
        let hasLive = false;

        for (const row of data as Array<{
          currency_code: string;
          units_per_inr: number | string;
          source?: string;
          effective_at?: string;
        }>) {
          const code = row.currency_code?.toUpperCase() as CurrencyCode;
          const val = Number(row.units_per_inr);
          if (code in rates && Number.isFinite(val) && val > 0) {
            rates[code] = val;
            if (row.source) source = row.source;
            if (row.source && row.source !== 'baseline_default') hasLive = true;
            if (row.effective_at && (!updatedAt || row.effective_at > updatedAt)) {
              updatedAt = row.effective_at;
            }
          }
        }

        const expectedCount = currencyOptions.length - 1;
        if (data.length >= Math.min(expectedCount, 120)) {
          return { rates, source, isLive: hasLive, updatedAt };
        }
      }
    } catch {
      // Fall through to live FX API
    }
  }

  return fetchLiveFxRates();
}

export const getServerExchangeRates = unstable_cache(
  fetchExchangeRatesUncached,
  ['zc-public-exchange-rates'],
  {
    revalidate: 900,
    tags: [CACHE_TAGS.fx],
  },
);

async function fetchShippingZonesUncached(): Promise<ShippingZone[]> {
  const client = createPublicReadClient();
  if (!client) return defaultShippingZones;

  try {
    const { data, error } = await client
      .from('shipping_zones')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) return defaultShippingZones;
    return (data as unknown as ShippingZone[]).map((z) => ({
      ...z,
      base_fee_inr_paise: Number(z.base_fee_inr_paise),
      per_extra_250g_inr_paise: Number(z.per_extra_250g_inr_paise),
      free_shipping_threshold_inr_paise:
        z.free_shipping_threshold_inr_paise === null
          ? null
          : Number(z.free_shipping_threshold_inr_paise),
    }));
  } catch {
    return defaultShippingZones;
  }
}

export const getServerShippingZones = unstable_cache(
  fetchShippingZonesUncached,
  ['zc-public-shipping-zones'],
  {
    revalidate: 600,
    tags: [CACHE_TAGS.shipping],
  },
);
