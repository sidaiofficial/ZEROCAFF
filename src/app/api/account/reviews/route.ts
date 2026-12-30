import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { cleanText, isValidSlug } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ reviews: [] });
  }

  try {
    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('reviews')
      .select('id, rating, title, body, status, verified_purchase, created_at, products(name, slug)')
      .eq('customer_email', auth.user.email?.toLowerCase() || '')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ reviews: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load reviews.' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Review service is not configured yet.' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      productSlug?: string;
      rating?: number;
      title?: string;
      body?: string;
    };

    const slug = cleanText(body.productSlug, 96).toLowerCase();
    const rating = Math.floor(Number(body.rating));
    const title = cleanText(body.title, 120);
    const reviewBody = cleanText(body.body, 1500);

    if (!isValidSlug(slug)) return NextResponse.json({ error: 'Please select a valid product.' }, { status: 400 });
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5.' }, { status: 400 });
    }
    if (reviewBody.length < 10) {
      return NextResponse.json({ error: 'Please write at least 10 characters for your review.' }, { status: 400 });
    }

    const supabase = createSupabaseAdmin();
    const [{ data: prod }, { data: ord }] = await Promise.all([
      supabase.from('products').select('id').eq('slug', slug).maybeSingle(),
      supabase
        .from('orders')
        .select('id, shipping_address, order_items(product_slug)')
        .eq('user_id', auth.user.id)
        .limit(50),
    ]);

    const verified = (ord ?? []).some((o) =>
      Array.isArray(o.order_items) &&
      (o.order_items as Array<{ product_slug?: string }>).some((it) => it.product_slug === slug),
    );
    const userCountry = String(
      ((ord?.[0]?.shipping_address as { countryCode?: string } | undefined)?.countryCode) || 'IN',
    ).toUpperCase().slice(0, 2);

    const { data, error } = await supabase
      .from('reviews')
      .insert({
        product_id: prod?.id ?? null,
        customer_name: auth.profile?.full_name || auth.user.email?.split('@')[0] || 'Customer',
        customer_email: auth.user.email?.toLowerCase() || '',
        country_code: userCountry,
        rating,
        title,
        body: reviewBody,
        verified_purchase: verified,
        status: 'pending',
      })
      .select('id, rating, title, body, status, verified_purchase, created_at')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, review: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not submit your review.' }, { status: 500 });
  }
}
