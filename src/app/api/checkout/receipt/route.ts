import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { getSessionUser, getUserProfile } from '@/lib/auth';
import { isValidUuid } from '@/lib/validation';

export const runtime = 'nodejs';

function verifyReceiptToken(orderId: string, orderNumber: string, token: string): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!secret || !token) return false;
  const expected = createHmac('sha256', secret)
    .update(`${orderId}:${orderNumber}`)
    .digest('hex')
    .slice(0, 32);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const orderId = request.nextUrl.searchParams.get('order') || '';
  const receiptToken = request.nextUrl.searchParams.get('receipt') || '';
  if (!isValidUuid(orderId)) {
    return NextResponse.json({ error: 'Invalid order id.' }, { status: 400 });
  }

  const supabase = createSupabaseAdmin();
  const { data: order } = await supabase
    .from('orders')
    .select(
      'id, order_number, user_id, email, status, payment_method, payment_status, currency_code, subtotal_minor, shipping_minor, tax_minor, total_minor, shipping_address, shipping_estimate, tracking_carrier, tracking_number, created_at, paid_at',
    )
    .eq('id', orderId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const user = await getSessionUser();
  const profile = await getUserProfile(user);
  const isOwner = Boolean(user && order.user_id && user.id === order.user_id);
  const isAdmin = profile?.role === 'admin';
  const hasValidToken = verifyReceiptToken(order.id, order.order_number || order.id, receiptToken);

  if (!isOwner && !isAdmin && !hasValidToken) {
    return NextResponse.json({ error: 'You are not authorized to view this receipt.' }, { status: 403 });
  }

  const { data: items } = await supabase
    .from('order_items')
    .select('id, product_slug, product_name, quantity, unit_price_minor, line_total_minor')
    .eq('order_id', order.id);

  return NextResponse.json({ order, items: items ?? [] });
}
