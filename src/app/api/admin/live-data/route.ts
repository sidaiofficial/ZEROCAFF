import { NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { getAdminCache, setAdminCache } from '@/lib/cache';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { getCountryMeta } from '@/lib/shipping';

export const runtime = 'nodejs';

const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' };

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const cached = getAdminCache<Record<string, unknown>>('admin:live-data');
  if (cached) {
    return NextResponse.json(cached, { headers: { ...NO_STORE, 'X-ZC-Cache': 'HIT' } });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({
      customers: [],
      warehouses: [],
      batches: [],
      markets: [],
      shippingZones: [],
      payments: [],
      coupons: [],
      reviews: [],
      tickets: [],
    });
  }

  try {
    const supabase = createSupabaseAdmin();
    const [
      customersRes,
      warehousesRes,
      batchesRes,
      marketsRes,
      zonesRes,
      paymentsRes,
      couponsRes,
      reviewsRes,
      ticketsRes,
      messagesRes,
      ordersRes,
    ] = await Promise.all([
      supabase.from('customers').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('warehouses').select('*').order('is_default', { ascending: false }),
      supabase.from('inventory_batches').select('*, products(name, sku), warehouses(code)').order('created_at', { ascending: false }).limit(200),
      supabase.from('markets').select('*').order('name', { ascending: true }),
      supabase.from('shipping_zones').select('*').order('sort_order', { ascending: true }),
      supabase.from('payments').select('*, orders(order_number, email)').order('created_at', { ascending: false }).limit(200),
      supabase.from('coupons').select('*').order('created_at', { ascending: false }),
      supabase.from('reviews').select('*, products(name)').order('created_at', { ascending: false }).limit(200),
      supabase.from('support_tickets').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('orders').select('shipping_address, total_inr_paise, status'),
    ]);

    const orderRows = (ordersRes.data ?? []) as Array<{
      shipping_address?: { countryCode?: string };
      total_inr_paise?: number;
      status?: string;
    }>;
    const validRevOrders = orderRows.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
    const totalRevPaise = validRevOrders.reduce((s, o) => s + Number(o.total_inr_paise || 0), 0);

    const customers = ((customersRes.data ?? []) as Array<Record<string, unknown>>).map((c) => {
      const cc = String(c.country_code || 'IN').toUpperCase();
      const meta = getCountryMeta(cc);
      const count = Number(c.total_orders || 0);
      return {
        id: String(c.id),
        name: String(c.full_name || c.email || ''),
        email: String(c.email || ''),
        phone: String(c.phone || ''),
        countryCode: cc,
        countryFlag: meta?.flag || '🌍',
        ordersCount: count,
        lifetimeValueInr: Number(c.lifetime_value_inr_paise || 0) / 100,
        lastOrderAt: String(c.updated_at || c.created_at || ''),
        segment: (count >= 4 ? 'VIP' : count >= 2 ? 'Repeat' : 'New') as 'VIP' | 'Repeat' | 'New' | 'At Risk',
        locale: String(c.preferred_locale || 'en'),
        currency: String(c.preferred_currency || 'INR'),
      };
    });

    const warehouses = ((warehousesRes.data ?? []) as Array<Record<string, unknown>>).map((w) => ({
      id: String(w.id),
      code: String(w.code),
      name: String(w.name),
      city: String(w.city || ''),
      countryCode: String(w.country_code || 'IN'),
      isDefault: Boolean(w.is_default),
      isActive: Boolean(w.is_active),
    }));

    const batches = ((batchesRes.data ?? []) as Array<Record<string, unknown>>).map((b) => {
      const prod = b.products as { name?: { en?: string } | string; sku?: string } | null;
      const wh = b.warehouses as { code?: string } | null;
      const prodName = typeof prod?.name === 'string' ? prod.name : prod?.name?.en || '';
      return {
        id: String(b.id),
        productName: prodName,
        sku: String(prod?.sku || ''),
        batchNumber: String(b.batch_number || ''),
        warehouseCode: String(wh?.code || ''),
        quantity: Number(b.quantity || 0),
        manufacturedOn: String(b.manufactured_on || ''),
        expiresOn: String(b.expires_on || ''),
        status: (b.status as 'active' | 'quarantined' | 'depleted' | 'expired') || 'active',
      };
    });

    const markets = ((marketsRes.data ?? []) as Array<Record<string, unknown>>).map((m) => {
      const codes = Array.isArray(m.country_codes) ? (m.country_codes as string[]) : [];
      const marketRev = validRevOrders
        .filter((o) => codes.includes(String(o.shipping_address?.countryCode || '').toUpperCase()))
        .reduce((s, o) => s + Number(o.total_inr_paise || 0), 0);
      const firstMeta = codes[0] ? getCountryMeta(codes[0]) : undefined;
      return {
        code: String(m.code),
        name: String(m.name),
        flag: firstMeta?.flag || '🌍',
        region: firstMeta?.region || 'Global',
        currency: String(m.currency_code || 'INR'),
        language: String(m.language_code || 'en'),
        taxRatePct: Number(m.tax_rate_bps || 0) / 100,
        taxInclusive: Boolean(m.tax_inclusive),
        importDutyNote: String(m.import_duty_note || ''),
        shippingBaseInr: 0,
        freeShippingInr: null,
        priceAdjustmentPct: Number(m.price_adjustment_pct || 0),
        enabled: Boolean(m.is_active),
        sharePct: totalRevPaise > 0 ? Number(((marketRev / totalRevPaise) * 100).toFixed(1)) : 0,
      };
    });

    const shippingZones = ((zonesRes.data ?? []) as Array<Record<string, unknown>>).map((z) => ({
      id: String(z.id),
      code: String(z.code),
      name: String(z.name),
      countries: Array.isArray(z.countries) ? (z.countries as string[]) : [],
      carrier: 'DHL / FedEx / Domestic',
      baseFeeInr: Number(z.base_fee_inr_paise || 0) / 100,
      extra250gInr: Number(z.per_extra_250g_inr_paise || 0) / 100,
      freeFromInr: z.free_shipping_threshold_inr_paise !== null && z.free_shipping_threshold_inr_paise !== undefined
        ? Number(z.free_shipping_threshold_inr_paise) / 100
        : null,
      etaDays: `${Number(z.estimated_days_min || 5)}–${Number(z.estimated_days_max || 12)} days`,
      codAvailable: Boolean(z.cod_available),
      isActive: Boolean(z.is_active),
    }));

    const payments = ((paymentsRes.data ?? []) as Array<Record<string, unknown>>).map((p) => {
      const ord = p.orders as { order_number?: string; email?: string } | null;
      const rawStatus = String(p.status || 'pending');
      const status =
        rawStatus === 'captured' || rawStatus === 'authorized'
          ? 'paid'
          : (rawStatus as 'pending' | 'paid' | 'failed' | 'refunded' | 'cod_due');
      return {
        id: String(p.id),
        orderNumber: String(ord?.order_number || p.order_id || ''),
        customerEmail: String(ord?.email || ''),
        provider: String(p.provider || 'razorpay'),
        providerPaymentId: String(p.provider_payment_id || ''),
        method: String(p.method || ''),
        currency: String(p.currency_code || 'INR'),
        amountInr: Number(p.amount_inr_paise || 0) / 100,
        status,
        createdAt: String(p.created_at || ''),
      };
    });

    const coupons = ((couponsRes.data ?? []) as Array<Record<string, unknown>>).map((c) => ({
      id: String(c.id),
      code: String(c.code),
      type: c.discount_type as 'percentage' | 'fixed_inr' | 'free_shipping',
      value: Number(c.value || 0),
      minOrderInr: Number(c.min_order_inr_paise || 0) / 100,
      usedCount: Number(c.used_count || 0),
      maxUses: c.max_uses === null || c.max_uses === undefined ? null : Number(c.max_uses),
      markets: Array.isArray(c.market_codes) && (c.market_codes as string[]).length > 0
        ? (c.market_codes as string[]).join(', ')
        : 'All Markets',
      expiresOn: c.ends_at ? String(c.ends_at).slice(0, 10) : '',
      isActive: Boolean(c.is_active),
    }));

    const reviews = ((reviewsRes.data ?? []) as Array<Record<string, unknown>>).map((r) => {
      const prod = r.products as { name?: { en?: string } | string } | null;
      const prodName = typeof prod?.name === 'string' ? prod.name : prod?.name?.en || '';
      const cc = String(r.country_code || 'IN').toUpperCase();
      return {
        id: String(r.id),
        productName: prodName,
        customerName: String(r.customer_name || ''),
        countryFlag: getCountryMeta(cc)?.flag || '🌍',
        rating: Number(r.rating || 0),
        title: String(r.title || ''),
        body: String(r.body || ''),
        verified: Boolean(r.verified_purchase),
        status: (r.status as 'pending' | 'approved' | 'rejected') || 'pending',
        createdAt: String(r.created_at || '').slice(0, 10),
      };
    });

    const supportTickets = ((ticketsRes.data ?? []) as Array<Record<string, unknown>>).map((t) => ({
      id: String(t.id),
      ticketNumber: String(t.ticket_number || t.id),
      customerName: String(t.customer_name || ''),
      customerEmail: String(t.customer_email || ''),
      orderNumber: String(t.order_number || ''),
      subject: String(t.subject || ''),
      message: String(t.message || ''),
      priority: (t.priority as 'low' | 'normal' | 'high' | 'urgent') || 'normal',
      status: (t.status as 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed') || 'open',
      createdAt: String(t.created_at || ''),
    }));

    // Merge real storefront contact form submissions as tickets if support_tickets doesn't already cover them
    const contactTickets = ((messagesRes.data ?? []) as Array<Record<string, unknown>>).map((cm) => ({
      id: `msg-${String(cm.id)}`,
      ticketNumber: `MSG-${String(cm.id).slice(0, 6).toUpperCase()}`,
      customerName: String(cm.name || ''),
      customerEmail: String(cm.email || ''),
      orderNumber: String(cm.order_number || ''),
      subject: String(cm.subject || 'Website inquiry'),
      message: String(cm.message || ''),
      priority: 'normal' as const,
      status: (cm.status === 'resolved' ? 'resolved' : cm.status === 'in_progress' ? 'in_progress' : 'open') as 'open' | 'in_progress' | 'resolved',
      createdAt: String(cm.created_at || ''),
    }));

    const payload = {
      customers,
      warehouses,
      batches,
      markets,
      shippingZones,
      payments,
      coupons,
      reviews,
      tickets: [...supportTickets, ...contactTickets],
    };
    setAdminCache('admin:live-data', payload, 30_000);
    return NextResponse.json(payload, { headers: { ...NO_STORE, 'X-ZC-Cache': 'MISS' } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load live admin data.' },
      { status: 500 },
    );
  }
}
