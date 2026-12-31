import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { CACHE_TAGS, invalidateAdminCache, invalidatePublicCaches } from '@/lib/cache';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { cleanText, isValidImageUrl, isValidSlug, isValidUuid } from '@/lib/validation';

export const runtime = 'nodejs';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid product id.' }, { status: 400 });

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    if (typeof body.slug === 'string') {
      const slug = cleanText(body.slug, 96).toLowerCase();
      if (!isValidSlug(slug)) return NextResponse.json({ error: 'Invalid slug format.' }, { status: 400 });
      updates.slug = slug;
    }
    if (typeof body.sku === 'string') updates.sku = cleanText(body.sku, 48).toUpperCase();
    if (typeof body.nameEn === 'string') {
      const supabase = createSupabaseAdmin();
      const { data: existing } = await supabase.from('products').select('name').eq('id', id).maybeSingle();
      const prev = (existing?.name as Record<string, string>) || {};
      updates.name = {
        ...prev,
        en: cleanText(body.nameEn, 160),
        ...(typeof body.nameHi === 'string' && body.nameHi.trim() ? { hi: cleanText(body.nameHi, 160) } : {}),
      };
    }
    if (typeof body.subtitleEn === 'string') {
      const supabase = createSupabaseAdmin();
      const { data: existing } = await supabase.from('products').select('subtitle').eq('id', id).maybeSingle();
      updates.subtitle = { ...((existing?.subtitle as Record<string, string>) || {}), en: cleanText(body.subtitleEn, 240) };
    }
    if (typeof body.descriptionEn === 'string') {
      const supabase = createSupabaseAdmin();
      const { data: existing } = await supabase.from('products').select('description').eq('id', id).maybeSingle();
      updates.description = { ...((existing?.description as Record<string, string>) || {}), en: cleanText(body.descriptionEn, 2000) };
    }
    if (typeof body.ingredientsEn === 'string') {
      const supabase = createSupabaseAdmin();
      const { data: existing } = await supabase.from('products').select('ingredients').eq('id', id).maybeSingle();
      updates.ingredients = { ...((existing?.ingredients as Record<string, string>) || {}), en: cleanText(body.ingredientsEn, 1000) };
    }
    if (typeof body.badgeEn === 'string') {
      const supabase = createSupabaseAdmin();
      const { data: existing } = await supabase.from('products').select('badge').eq('id', id).maybeSingle();
      updates.badge = { ...((existing?.badge as Record<string, string>) || {}), en: cleanText(body.badgeEn, 60) };
    }
    if (body.netWeightG !== undefined) {
      const w = Math.floor(Number(body.netWeightG));
      if (!Number.isFinite(w) || w <= 0) return NextResponse.json({ error: 'Invalid net weight.' }, { status: 400 });
      updates.net_weight_g = w;
    }
    if (body.priceInr !== undefined) {
      const p = Math.round(Number(body.priceInr) * 100);
      if (!Number.isFinite(p) || p < 0) return NextResponse.json({ error: 'Invalid price.' }, { status: 400 });
      updates.price_inr_paise = p;
    }
    if (body.compareAtInr !== undefined) {
      updates.compare_at_inr_paise =
        body.compareAtInr && Number(body.compareAtInr) > 0
          ? Math.round(Number(body.compareAtInr) * 100)
          : null;
    }
    if (body.stockQuantity !== undefined) {
      updates.stock_quantity = Math.max(0, Math.floor(Number(body.stockQuantity)));
    }
    if (Array.isArray(body.imageUrls)) {
      updates.image_urls = body.imageUrls
        .map((u) => cleanText(u, 500))
        .filter(isValidImageUrl);
    }
    if (typeof body.isActive === 'boolean') updates.is_active = body.isActive;
    if (body.sortOrder !== undefined) updates.sort_order = Math.floor(Number(body.sortOrder));

    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    invalidatePublicCaches([CACHE_TAGS.catalog]);
    invalidateAdminCache();
    return NextResponse.json({ product: data });
  } catch {
    return NextResponse.json({ error: 'Invalid product update.' }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid product id.' }, { status: 400 });

  const supabase = createSupabaseAdmin();
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  invalidatePublicCaches([CACHE_TAGS.catalog]);
  invalidateAdminCache();
  return NextResponse.json({ ok: true });
}
