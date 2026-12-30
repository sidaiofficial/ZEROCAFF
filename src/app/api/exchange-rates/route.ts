import { NextResponse } from 'next/server';
import { fetchLiveFxRates } from '@/lib/fx-sync';

export const runtime = 'nodejs';

export async function GET() {
  const snapshot = await fetchLiveFxRates();
  return NextResponse.json(snapshot, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
