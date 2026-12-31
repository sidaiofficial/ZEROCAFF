import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { CACHE_TAGS, invalidateAdminCache, invalidatePublicCaches } from '@/lib/cache';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { cleanText, COUNTRY_CODE_REGEX, isValidUuid } from '@/lib/validation';

export const runtime = 'nodejs';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid zone id.' }, { status: 400 });

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    if (typeof body.name === 'string') updates.name = cleanText(body.name, 100);
    if (Array.isArray(body.countries)) {
      updates.countries = Array.from(
        new Set(body.countries.map((c) => cleanText(c, 2).toUpperCase()).filter((c) => COUNTRY_CODE_REGEX.test(c))),
      );
    }
    if (body.baseFeeInr !== undefined) updates.base_fee_inr_paise = Math.max(0, Math.round(Number(body.baseFeeInr) * 100));
    if (body.perExtra250gInr !== undefined) updates.per_extra_250g_inr_paise = Math.max(0, Math.round(Number(body.perExtra250gInr) * 100));
    if (body.freeShippingThresholdInr !== undefined) {
      updates.free_shipping_threshold_inr_paise =
        body.freeShippingThresholdInr && Number(body.freeShippingThresholdInr) > 0
          ? Math.round(Number(body.freeShippingThresholdInr) * 100)
          : null;
    }
    if (body.estimatedDaysMin !== undefined) updates.estimated_days_min = Math.max(1, Math.floor(Number(body.estimatedDaysMin)));
    if (body.estimatedDaysMax !== undefined) updates.estimated_days_max = Math.max(1, Math.floor(Number(body.estimatedDaysMax)));
    if (typeof body.dutiesNote === 'string') updates.duties_note = cleanText(body.dutiesNote, 300);
    if (typeof body.codAvailable === 'boolean') updates.cod_available = body.codAvailable;
    if (typeof body.isActive === 'boolean') updates.is_active = body.isActive;

    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('shipping_zones')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    invalidatePublicCaches([CACHE_TAGS.shipping]);
    invalidateAdminCache();
    return NextResponse.json({ zone: data });
  } catch {
    return NextResponse.json({ error: 'Invalid shipping zone update.' }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid zone id.' }, { status: 400 });

  const supabase = createSupabaseAdmin();
  const { error } = await supabase.from('shipping_zones').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  invalidatePublicCaches([CACHE_TAGS.shipping]);
  invalidateAdminCache();
  return NextResponse.json({ ok: true });
}
