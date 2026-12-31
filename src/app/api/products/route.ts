import { NextResponse } from 'next/server';
import { getServerCatalog, getServerExchangeRates } from '@/lib/server-data';

export const runtime = 'nodejs';

export async function GET() {
  const [products, exchangeRates] = await Promise.all([
    getServerCatalog(),
    getServerExchangeRates(),
  ]);
  return NextResponse.json(
    { products, exchangeRates },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    },
  );
}
