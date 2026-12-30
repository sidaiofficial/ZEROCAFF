import { NextRequest, NextResponse } from 'next/server';
import { calculateServerQuote, type QuoteLineInput } from '@/lib/pricing';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { isRazorpayConfigured } from '@/lib/razorpay';
import { isSupabaseAdminConfigured } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(`quote:${getClientIp(request)}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests. Please slow down.' }, { status: 429 });
  }

  try {
    const body = (await request.json()) as {
      items?: QuoteLineInput[];
      countryCode?: string;
      currencyCode?: string;
    };

    const result = await calculateServerQuote({
      items: body.items ?? [],
      countryCode: body.countryCode || 'IN',
      currencyCode: body.currencyCode || 'INR',
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({
      quote: result.quote,
      paymentsReady: {
        razorpay: isRazorpayConfigured(),
        database: isSupabaseAdminConfigured(),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
