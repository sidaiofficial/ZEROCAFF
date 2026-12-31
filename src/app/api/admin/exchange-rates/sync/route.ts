import { NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { CACHE_TAGS, invalidateAdminCache, invalidatePublicCaches } from '@/lib/cache';
import { syncExchangeRates } from '@/lib/fx-sync';

export const runtime = 'nodejs';

export async function POST() {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const result = await syncExchangeRates();
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  invalidatePublicCaches([CACHE_TAGS.fx]);
  invalidateAdminCache();
  return NextResponse.json(result);
}
