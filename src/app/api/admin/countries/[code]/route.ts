import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { getWorldCountry } from '@/lib/admin/countries-195';
import { cleanText } from '@/lib/validation';

export const runtime = 'nodejs';

const VALID_STATUS = new Set([
  'prospecting',
  'research',
  'compliance_pending',
  'launch_ready',
  'active',
  'paused',
]);

const VALID_MKT = new Set(['not_started', 'planning', 'active', 'paused']);

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { code } = await context.params;
  const upper = code.trim().toUpperCase();
  const base = getWorldCountry(upper);
  if (!base) return NextResponse.json({ error: 'Country not found.' }, { status: 404 });

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ mode: 'preview', country: base });
  }

  const supabase = createSupabaseAdmin();
  const { data: row, error } = await supabase
    .from('world_countries')
    .select('*')
    .eq('code', upper)
    .maybeSingle();

  if (error || !row) {
    return NextResponse.json({ mode: 'preview', country: base });
  }

  return NextResponse.json({ mode: 'live', country: { ...base, ...row } });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { code } = await context.params;
  const upper = code.trim().toUpperCase();
  if (!getWorldCountry(upper)) {
    return NextResponse.json({ error: 'Invalid ISO country code.' }, { status: 404 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Database admin credentials are not configured.' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (typeof body.websiteEnabled === 'boolean') updates.website_enabled = body.websiteEnabled;
    if (typeof body.checkoutEnabled === 'boolean') updates.checkout_enabled = body.checkoutEnabled;
    if (typeof body.shippingEnabled === 'boolean') updates.shipping_enabled = body.shippingEnabled;
    if (typeof body.distributorAppsEnabled === 'boolean') updates.distributor_apps_enabled = body.distributorAppsEnabled;
    if (typeof body.marketStatus === 'string' && VALID_STATUS.has(body.marketStatus)) {
      updates.market_status = body.marketStatus;
    }
    if (typeof body.marketingStatus === 'string' && VALID_MKT.has(body.marketingStatus)) {
      updates.marketing_status = body.marketingStatus;
    }
    if (body.exchangeRateOverride !== undefined) {
      const num = body.exchangeRateOverride === null || body.exchangeRateOverride === '' ? null : Number(body.exchangeRateOverride);
      updates.exchange_rate_override = num !== null && Number.isFinite(num) && num > 0 ? num : null;
    }
    if (typeof body.defaultLanguage === 'string') updates.default_language = cleanText(body.defaultLanguage, 8);
    if (Array.isArray(body.availableLanguages)) {
      updates.available_languages = body.availableLanguages.map((l) => cleanText(l, 8)).filter(Boolean);
    }
    if (body.localPricePouch250gInr !== undefined) {
      updates.local_price_pouch_250g_paise = Math.max(0, Math.round(Number(body.localPricePouch250gInr) * 100));
    }
    if (body.localPriceJar100gInr !== undefined) {
      updates.local_price_jar_100g_paise = Math.max(0, Math.round(Number(body.localPriceJar100gInr) * 100));
    }
    if (typeof body.taxName === 'string') updates.tax_name = cleanText(body.taxName, 40);
    if (body.taxRatePct !== undefined) updates.tax_rate_bps = Math.max(0, Math.min(10000, Math.round(Number(body.taxRatePct) * 100)));
    if (body.customsDutyPct !== undefined) updates.customs_duty_bps = Math.max(0, Math.min(10000, Math.round(Number(body.customsDutyPct) * 100)));
    if (typeof body.hsCodeDefault === 'string') updates.hs_code_default = cleanText(body.hsCodeDefault, 24);
    if (typeof body.importDutyNote === 'string') updates.import_duty_note = cleanText(body.importDutyNote, 400);
    if (body.shippingBaseInr !== undefined) updates.shipping_base_inr_paise = Math.max(0, Math.round(Number(body.shippingBaseInr) * 100));
    if (typeof body.deliveryEtaDays === 'string') updates.delivery_eta_days = cleanText(body.deliveryEtaDays, 60);
    if (Array.isArray(body.shippingCarriers)) {
      updates.shipping_carriers = body.shippingCarriers.map((c) => cleanText(c, 60)).filter(Boolean);
    }
    if (typeof body.regulatoryNotes === 'string') updates.regulatory_notes = cleanText(body.regulatoryNotes, 2000);

    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('world_countries')
      .update(updates)
      .eq('code', upper)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: error.code === 'PGRST205' ? 503 : 400 });
    }

    return NextResponse.json({ ok: true, country: data });
  } catch {
    return NextResponse.json({ error: 'Invalid country update payload.' }, { status: 400 });
  }
}
