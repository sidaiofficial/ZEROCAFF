import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { CACHE_TAGS, invalidateAdminCache, invalidatePublicCaches } from '@/lib/cache';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { cleanText, COUNTRY_CODE_REGEX } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from('shipping_zones')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ zones: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      code?: string;
      name?: string;
      countries?: string[];
      baseFeeInr?: number;
      perExtra250gInr?: number;
      freeShippingThresholdInr?: number | null;
      estimatedDaysMin?: number;
      estimatedDaysMax?: number;
      dutiesNote?: string;
      codAvailable?: boolean;
      isActive?: boolean;
    };

    const code = cleanText(body.code, 16).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const name = cleanText(body.name, 100);
    const countries = Array.isArray(body.countries)
      ? Array.from(new Set(body.countries.map((c) => cleanText(c, 2).toUpperCase()).filter((c) => COUNTRY_CODE_REGEX.test(c))))
      : [];

    if (!code || !name || countries.length === 0) {
      return NextResponse.json({ error: 'Code, name, and at least one valid ISO country code are required.' }, { status: 400 });
    }

    const minDays = Math.max(1, Math.floor(Number(body.estimatedDaysMin ?? 5)));
    const maxDays = Math.max(minDays, Math.floor(Number(body.estimatedDaysMax ?? 10)));

    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('shipping_zones')
      .insert({
        code,
        name,
        countries,
        base_fee_inr_paise: Math.max(0, Math.round(Number(body.baseFeeInr ?? 0) * 100)),
        per_extra_250g_inr_paise: Math.max(0, Math.round(Number(body.perExtra250gInr ?? 0) * 100)),
        free_shipping_threshold_inr_paise:
          body.freeShippingThresholdInr !== null && body.freeShippingThresholdInr !== undefined && Number(body.freeShippingThresholdInr) > 0
            ? Math.round(Number(body.freeShippingThresholdInr) * 100)
            : null,
        estimated_days_min: minDays,
        estimated_days_max: maxDays,
        duties_note: cleanText(body.dutiesNote, 300),
        cod_available: Boolean(body.codAvailable),
        is_active: body.isActive !== false,
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    invalidatePublicCaches([CACHE_TAGS.shipping]);
    invalidateAdminCache();
    return NextResponse.json({ zone: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid shipping zone payload.' }, { status: 400 });
  }
}
