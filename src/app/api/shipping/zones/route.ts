import { NextResponse } from 'next/server';
import { getServerShippingZones } from '@/lib/server-data';
import { supportedCountries } from '@/lib/shipping';

export const runtime = 'nodejs';

export async function GET() {
  const zones = await getServerShippingZones();
  return NextResponse.json(
    { zones, countries: supportedCountries },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
      },
    },
  );
}
