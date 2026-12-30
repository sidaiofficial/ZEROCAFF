import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import {
  currencyOptions,
  fallbackFxRates,
  type CurrencyCode,
  type ExchangeRateMap,
  type ExchangeRateSnapshot,
} from '@/lib/currency';

const PRIMARY_FX_URL = 'https://open.er-api.com/v6/latest/INR';
const FALLBACK_FX_URL = 'https://api.frankfurter.dev/v1/latest?base=INR';
const USD_TO_AED_PEG = 3.6725;
const USD_TO_SAR_PEG = 3.75;

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour in-memory cache

let memoryCache: { snapshot: ExchangeRateSnapshot; expiresAt: number } | null = null;

function extractRates(rawRates: Record<string, unknown>, baseSource: string): {
  rates: ExchangeRateMap;
  foundCount: number;
  source: string;
} {
  const rates: ExchangeRateMap = { ...fallbackFxRates };
  let foundCount = 0;

  const usdRate = typeof rawRates.USD === 'number' && rawRates.USD > 0 ? rawRates.USD : fallbackFxRates.USD;

  for (const option of currencyOptions) {
    if (option.code === 'INR') {
      rates.INR = 1;
      continue;
    }
    let val = rawRates[option.code];
    if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
      if (option.code === 'AED') val = usdRate * USD_TO_AED_PEG;
      else if (option.code === 'SAR') val = usdRate * USD_TO_SAR_PEG;
    }
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      rates[option.code] = Number(val.toFixed(8));
      foundCount += 1;
    }
  }

  return { rates, foundCount, source: baseSource };
}

export async function fetchLiveFxRates(): Promise<ExchangeRateSnapshot> {
  if (memoryCache && memoryCache.expiresAt > Date.now()) {
    return memoryCache.snapshot;
  }

  const candidates = [
    process.env.FX_API_URL || PRIMARY_FX_URL,
    PRIMARY_FX_URL,
    FALLBACK_FX_URL,
  ].filter((url, idx, arr) => Boolean(url) && arr.indexOf(url) === idx);

  for (const url of candidates) {
    try {
      const response = await fetch(url, {
        cache: 'no-store',
        signal: AbortSignal.timeout(4500),
      });
      if (!response.ok) continue;
      const payload = (await response.json()) as {
        rates?: Record<string, unknown>;
        conversion_rates?: Record<string, unknown>;
      };
      const rawRates = payload.rates || payload.conversion_rates;
      if (!rawRates || typeof rawRates !== 'object' || typeof rawRates.USD !== 'number') {
        continue;
      }

      const source = url.includes('er-api')
        ? 'open_er_api'
        : url.includes('frankfurter')
          ? 'frankfurter_ecb'
          : 'fx_api';

      const extracted = extractRates(rawRates, source);
      if (extracted.foundCount >= 6) {
        const snapshot: ExchangeRateSnapshot = {
          rates: extracted.rates,
          source: extracted.source,
          isLive: true,
          updatedAt: new Date().toISOString(),
        };
        memoryCache = { snapshot, expiresAt: Date.now() + CACHE_TTL_MS };
        return snapshot;
      }
    } catch {
      // Try next fallback provider cleanly
    }
  }

  return {
    rates: { ...fallbackFxRates },
    source: 'baseline_default',
    isLive: false,
    updatedAt: null,
  };
}

export async function syncExchangeRates(): Promise<
  | { ok: true; updated: number; source: string; effectiveAt: string; rates: ExchangeRateMap }
  | { ok: false; error: string; status: number }
> {
  memoryCache = null;
  const snapshot = await fetchLiveFxRates();

  if (!snapshot.isLive) {
    return {
      ok: false,
      error: 'Could not reach any exchange-rate provider. Please try again.',
      status: 502,
    };
  }

  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      error: 'Supabase service role environment variables are not configured.',
      status: 503,
    };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const farFuture = new Date(now.getTime() + 100 * 365 * 24 * 60 * 60 * 1000);

  const rows = currencyOptions.map((option) => ({
    currency_code: option.code as CurrencyCode,
    units_per_inr: option.code === 'INR' ? 1 : snapshot.rates[option.code],
    source: option.code === 'INR' ? 'base_inr' : snapshot.source,
    effective_at: now.toISOString(),
    expires_at: option.code === 'INR' ? farFuture.toISOString() : expiresAt.toISOString(),
  }));

  try {
    const supabase = createSupabaseAdmin();
    const { error } = await supabase
      .from('exchange_rates')
      .upsert(rows, { onConflict: 'currency_code' });

    if (error) {
      return { ok: false, error: error.message, status: 500 };
    }

    return {
      ok: true,
      updated: rows.length,
      source: snapshot.source,
      effectiveAt: now.toISOString(),
      rates: snapshot.rates,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to store exchange rates.',
      status: 500,
    };
  }
}
