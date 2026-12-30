import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { isValidOrderStatus } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const status = request.nextUrl.searchParams.get('status') || '';
  const query = (request.nextUrl.searchParams.get('q') || '').trim().toLowerCase();

  const supabase = createSupabaseAdmin();
  let dbQuery = supabase
    .from('orders')
    .select(
      'id, order_number, email, phone, status, payment_method, payment_status, currency_code, subtotal_minor, shipping_minor, total_minor, total_inr_paise, shipping_zone_code, shipping_address, tracking_carrier, tracking_number, notes, created_at, paid_at, shipped_at, order_items(product_id, product_slug, product_name, quantity, unit_price_inr_paise, line_total_inr_paise, line_total_minor)',
    )
    .order('created_at', { ascending: false })
    .limit(150);

  if (status && status !== 'all' && isValidOrderStatus(status)) {
    dbQuery = dbQuery.eq('status', status);
  }

  const { data, error } = await dbQuery;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const filtered = query
    ? (data ?? []).filter(
        (order) =>
          (order.order_number || '').toLowerCase().includes(query) ||
          (order.email || '').toLowerCase().includes(query) ||
          (order.tracking_number || '').toLowerCase().includes(query),
      )
    : (data ?? []);

  return NextResponse.json({ orders: filtered });
}
