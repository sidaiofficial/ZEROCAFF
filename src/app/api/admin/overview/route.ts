import { NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { isResendConfigured } from '@/lib/email';
import { isRazorpayConfigured } from '@/lib/razorpay';

export const runtime = 'nodejs';

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createSupabaseAdmin();

  const [ordersRes, productsRes, subscribersRes, messagesRes, ratesRes] = await Promise.all([
    supabase
      .from('orders')
      .select('id, status, payment_status, total_inr_paise, created_at')
      .order('created_at', { ascending: false })
      .limit(500),
    supabase.from('products').select('id, stock_quantity, is_active'),
    supabase
      .from('newsletter_subscribers')
      .select('id', { count: 'exact', head: true })
      .not('confirmed_at', 'is', null)
      .is('unsubscribed_at', null),
    supabase
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new'),
    supabase.from('exchange_rates').select('currency_code, units_per_inr, source, effective_at, expires_at'),
  ]);

  const orders = ordersRes.data ?? [];
  const revenueInrPaise = orders
    .filter((o) => o.payment_status === 'paid' || o.status === 'delivered')
    .reduce((sum, o) => sum + Number(o.total_inr_paise || 0), 0);
  const pendingCodPaise = orders
    .filter((o) => o.payment_status === 'cod_due' && o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_inr_paise || 0), 0);
  const openOrders = orders.filter((o) =>
    ['paid', 'processing', 'pending'].includes(o.status),
  ).length;
  const shippedOrders = orders.filter((o) => o.status === 'shipped').length;
  const products = productsRes.data ?? [];
  const lowStockCount = products.filter((p) => p.is_active && Number(p.stock_quantity) <= 10).length;

  return NextResponse.json({
    metrics: {
      totalOrders: orders.length,
      openOrders,
      shippedOrders,
      revenueInrPaise,
      pendingCodPaise,
      activeProducts: products.filter((p) => p.is_active).length,
      lowStockCount,
      confirmedSubscribers: subscribersRes.count ?? 0,
      unreadMessages: messagesRes.count ?? 0,
    },
    exchangeRates: ratesRes.data ?? [],
    integrations: {
      resend: isResendConfigured(),
      razorpay: isRazorpayConfigured(),
      webhook: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
      fxCron: Boolean(process.env.CRON_SECRET),
    },
  });
}
