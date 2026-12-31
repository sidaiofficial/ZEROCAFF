import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { CACHE_TAGS, invalidateAdminCache, invalidatePublicCaches } from '@/lib/cache';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { cleanText, isValidImageUrl, isValidSlug } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      slug?: string;
      sku?: string;
      nameEn?: string;
      nameHi?: string;
      subtitleEn?: string;
      descriptionEn?: string;
      ingredientsEn?: string;
      badgeEn?: string;
      netWeightG?: number;
      priceInr?: number;
      compareAtInr?: number | null;
      stockQuantity?: number;
      imageUrls?: string[];
      isActive?: boolean;
      sortOrder?: number;
    };

    const slug = cleanText(body.slug, 96).toLowerCase();
    const sku = cleanText(body.sku, 48).toUpperCase();
    const nameEn = cleanText(body.nameEn, 160);
    const netWeightG = Math.floor(Number(body.netWeightG));
    const priceInrPaise = Math.round(Number(body.priceInr) * 100);
    const stockQuantity = Math.max(0, Math.floor(Number(body.stockQuantity ?? 0)));

    if (!isValidSlug(slug)) return NextResponse.json({ error: 'Slug must use lowercase letters, numbers, and hyphens only.' }, { status: 400 });
    if (!sku) return NextResponse.json({ error: 'SKU is required.' }, { status: 400 });
    if (!nameEn) return NextResponse.json({ error: 'Product name is required.' }, { status: 400 });
    if (!Number.isFinite(netWeightG) || netWeightG <= 0) return NextResponse.json({ error: 'Net weight must be greater than 0 g.' }, { status: 400 });
    if (!Number.isFinite(priceInrPaise) || priceInrPaise < 0) return NextResponse.json({ error: 'Price must be 0 or higher.' }, { status: 400 });

    const imageUrls = Array.isArray(body.imageUrls)
      ? body.imageUrls.map((u) => cleanText(u, 500)).filter(isValidImageUrl)
      : [];

    const compareAtPaise =
      body.compareAtInr !== null && body.compareAtInr !== undefined && Number(body.compareAtInr) > 0
        ? Math.round(Number(body.compareAtInr) * 100)
        : null;

    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .insert({
        slug,
        sku,
        name: { en: nameEn, ...(body.nameHi ? { hi: cleanText(body.nameHi, 160) } : {}) },
        subtitle: { en: cleanText(body.subtitleEn, 240) },
        description: { en: cleanText(body.descriptionEn, 2000) },
        ingredients: { en: cleanText(body.ingredientsEn, 1000) },
        badge: { en: cleanText(body.badgeEn, 60) },
        net_weight_g: netWeightG,
        price_inr_paise: priceInrPaise,
        compare_at_inr_paise: compareAtPaise,
        stock_quantity: stockQuantity,
        image_urls: imageUrls.length > 0 ? imageUrls : ['/images/zerocaff-pouch-front.webp'],
        is_active: Boolean(body.isActive),
        sort_order: Math.floor(Number(body.sortOrder ?? 10)),
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    invalidatePublicCaches([CACHE_TAGS.catalog]);
    invalidateAdminCache();
    return NextResponse.json({ product: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid product payload.' }, { status: 400 });
  }
}
