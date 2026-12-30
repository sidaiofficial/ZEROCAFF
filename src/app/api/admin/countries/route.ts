import { NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { WORLD_195_COUNTRIES, WORLD_REGIONS, type WorldCountryRecord } from '@/lib/admin/countries-195';

export const runtime = 'nodejs';

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({
      mode: 'preview',
      regions: WORLD_REGIONS,
      countries: WORLD_195_COUNTRIES,
    });
  }

  try {
    const supabase = createSupabaseAdmin();
    const { data: rows, error } = await supabase
      .from('world_countries')
      .select('*')
      .order('name', { ascending: true });

    if (error || !rows || rows.length === 0) {
      return NextResponse.json({
        mode: 'preview',
        reason: error?.code === 'PGRST205' ? 'schema_missing' : 'unseeded',
        regions: WORLD_REGIONS,
        countries: WORLD_195_COUNTRIES,
      });
    }

    const dbMap = new Map<string, Record<string, unknown>>();
    for (const r of rows as Array<Record<string, unknown>>) {
      dbMap.set(String(r.code).trim().toUpperCase(), r);
    }

    const [distRes, leadRes, docRes, orderRes] = await Promise.all([
      supabase.from('country_distributors').select('*'),
      supabase.from('country_leads').select('*'),
      supabase.from('country_compliance_docs').select('*'),
      supabase.from('orders').select('shipping_address, total_inr_paise'),
    ]);

    const orderStats = new Map<string, { count: number; revPaise: number }>();
    for (const o of (orderRes.data ?? []) as Array<{ shipping_address?: { countryCode?: string }; total_inr_paise?: number }>) {
      const cc = String(o.shipping_address?.countryCode || '').toUpperCase();
      if (!cc) continue;
      const cur = orderStats.get(cc) ?? { count: 0, revPaise: 0 };
      orderStats.set(cc, { count: cur.count + 1, revPaise: cur.revPaise + Number(o.total_inr_paise || 0) });
    }

    const merged: WorldCountryRecord[] = WORLD_195_COUNTRIES.map((base) => {
      const row = dbMap.get(base.code);
      const stats = orderStats.get(base.code);
      if (!row) return base;
      return {
        ...base,
        exchangeRateOverride: row.exchange_rate_override !== null && row.exchange_rate_override !== undefined ? Number(row.exchange_rate_override) : null,
        defaultLanguage: String(row.default_language || base.defaultLanguage),
        availableLanguages: Array.isArray(row.available_languages) ? (row.available_languages as string[]) : base.availableLanguages,
        marketStatus: (row.market_status as WorldCountryRecord['marketStatus']) || 'prospecting',
        websiteEnabled: Boolean(row.website_enabled),
        checkoutEnabled: Boolean(row.checkout_enabled),
        shippingEnabled: Boolean(row.shipping_enabled),
        distributorAppsEnabled: Boolean(row.distributor_apps_enabled),
        localPricePouch250gInr: Number(row.local_price_pouch_250g_paise ?? 199900) / 100,
        localPriceJar100gInr: Number(row.local_price_jar_100g_paise ?? 79900) / 100,
        taxName: String(row.tax_name || base.taxName),
        taxRatePct: Number(row.tax_rate_bps ?? 0) / 100,
        customsDutyPct: Number(row.customs_duty_bps ?? 0) / 100,
        hsCodeDefault: String(row.hs_code_default || '21013000'),
        importDutyNote: String(row.import_duty_note || base.importDutyNote),
        shippingBaseInr: Number(row.shipping_base_inr_paise ?? 189900) / 100,
        deliveryEtaDays: String(row.delivery_eta_days || base.deliveryEtaDays),
        shippingCarriers: Array.isArray(row.shipping_carriers) ? (row.shipping_carriers as string[]) : base.shippingCarriers,
        marketingStatus: (row.marketing_status as WorldCountryRecord['marketingStatus']) || 'not_started',
        regulatoryNotes: String(row.regulatory_notes || base.regulatoryNotes),
        ordersCount: stats?.count ?? 0,
        revenueInr: (stats?.revPaise ?? 0) / 100,
        distributors: (distRes.data ?? [])
          .filter((d) => String(d.country_code).trim().toUpperCase() === base.code)
          .map((d) => ({
            id: String(d.id),
            companyName: String(d.company_name),
            contactName: String(d.contact_name || ''),
            email: String(d.email || ''),
            phone: String(d.phone || ''),
            role: d.role,
            status: d.status,
            notes: String(d.notes || ''),
          })),
        leads: (leadRes.data ?? [])
          .filter((l) => String(l.country_code).trim().toUpperCase() === base.code)
          .map((l) => ({
            id: String(l.id),
            companyName: String(l.company_name),
            contactName: String(l.contact_name || ''),
            email: String(l.email || ''),
            phone: String(l.phone || ''),
            leadType: l.lead_type,
            estimatedMonthlyUnits: Number(l.estimated_monthly_units || 0),
            status: l.status,
            notes: String(l.notes || ''),
          })),
        complianceDocs: (docRes.data ?? [])
          .filter((c) => String(c.country_code).trim().toUpperCase() === base.code)
          .map((c) => ({
            id: String(c.id),
            title: String(c.title),
            docType: String(c.doc_type),
            authority: String(c.authority || ''),
            status: c.status,
            expiresOn: String(c.expires_on || ''),
            notes: String(c.notes || ''),
          })),
      };
    });

    return NextResponse.json({ mode: 'live', regions: WORLD_REGIONS, countries: merged });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load countries.' },
      { status: 500 },
    );
  }
}
