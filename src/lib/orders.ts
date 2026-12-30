import { randomBytes } from 'node:crypto';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { sendAdminNewOrderEmail, sendOrderConfirmationEmail } from '@/lib/email';
import type { CurrencyCode } from '@/lib/currency';
import { getCountryName } from '@/lib/shipping';

export function generateOrderNumber(): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const suffix = randomBytes(3).toString('hex').toUpperCase();
  return `ZC-${ymd}-${suffix}`;
}

export function formatShippingAddressSummary(addr: Record<string, unknown>): string {
  const parts = [
    addr.fullName,
    addr.line1,
    addr.line2,
    addr.city,
    addr.state,
    addr.postalCode,
    typeof addr.countryCode === 'string' ? getCountryName(addr.countryCode) : '',
  ]
    .map((v) => (typeof v === 'string' ? v.trim() : ''))
    .filter(Boolean);
  return parts.join(', ');
}

export async function restoreOrderStockOnce(orderId: string, actorId?: string | null) {
  const supabase = createSupabaseAdmin();
  const { data: order } = await supabase
    .from('orders')
    .select('id, stock_restored')
    .eq('id', orderId)
    .maybeSingle();

  if (!order || order.stock_restored) return;

  // Atomically claim restoration flag first
  const { data: claimed } = await supabase
    .from('orders')
    .update({ stock_restored: true })
    .eq('id', orderId)
    .eq('stock_restored', false)
    .select('id')
    .maybeSingle();

  if (!claimed) return;

  const { data: items } = await supabase
    .from('order_items')
    .select('product_id, quantity')
    .eq('order_id', orderId);

  for (const item of items ?? []) {
    if (item.product_id && item.quantity > 0) {
      await supabase.rpc('restore_product_stock', {
        p_product_id: item.product_id,
        p_qty: item.quantity,
      });
    }
  }

  await supabase.from('order_events').insert({
    order_id: orderId,
    actor_id: actorId ?? null,
    event_type: 'stock_restored',
    note: 'Reserved inventory returned to stock.',
  });
}

export async function finalizePaidOrder({
  orderId,
  providerPaymentId,
  providerSignature,
  eventSource,
}: {
  orderId: string;
  providerPaymentId: string;
  providerSignature?: string;
  eventSource: 'checkout_verify' | 'razorpay_webhook';
}): Promise<{ ok: true; alreadyPaid: boolean; orderNumber: string } | { ok: false; error: string }> {
  const supabase = createSupabaseAdmin();

  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();

  if (error || !order) {
    return { ok: false, error: 'Order not found.' };
  }

  if (order.payment_status === 'paid') {
    return { ok: true, alreadyPaid: true, orderNumber: order.order_number || order.id };
  }

  const nowIso = new Date().toISOString();
  const updatePayload: Record<string, unknown> = {
    status: 'paid',
    payment_status: 'paid',
    provider_payment_id: providerPaymentId,
    paid_at: nowIso,
  };
  if (providerSignature) {
    updatePayload.provider_signature = providerSignature;
  }

  const { data: updated, error: updateError } = await supabase
    .from('orders')
    .update(updatePayload)
    .eq('id', orderId)
    .neq('payment_status', 'paid')
    .select('id, order_number')
    .maybeSingle();

  if (updateError) {
    return { ok: false, error: updateError.message };
  }

  if (!updated) {
    // Another concurrent verify/webhook already finalized the order
    return { ok: true, alreadyPaid: true, orderNumber: order.order_number || order.id };
  }

  await supabase.from('order_events').insert({
    order_id: orderId,
    event_type: 'payment_captured',
    note: `Payment ${providerPaymentId} confirmed via ${eventSource}.`,
    metadata: { providerPaymentId, eventSource },
  });

  const { data: items } = await supabase
    .from('order_items')
    .select('product_name, quantity, line_total_minor')
    .eq('order_id', orderId);

  const addr = (order.shipping_address || {}) as Record<string, unknown>;
  const countryCode = typeof addr.countryCode === 'string' ? addr.countryCode : 'IN';
  const currencyCode = (order.currency_code || 'INR').trim().toUpperCase() as CurrencyCode;

  await Promise.allSettled([
    sendOrderConfirmationEmail({
      to: order.email,
      orderNumber: order.order_number || order.id,
      orderId: order.id,
      currencyCode,
      subtotalMinor: Number(order.subtotal_minor),
      shippingMinor: Number(order.shipping_minor),
      totalMinor: Number(order.total_minor),
      paymentMethod: 'razorpay',
      shippingEstimate: order.shipping_estimate || '5–10 business days',
      addressSummary: formatShippingAddressSummary(addr),
      locale: order.locale || 'en',
      items: (items ?? []).map((i) => ({
        product_name: i.product_name,
        quantity: Number(i.quantity),
        line_total_minor: Number(i.line_total_minor),
      })),
    }),
    sendAdminNewOrderEmail({
      orderNumber: order.order_number || order.id,
      customerEmail: order.email,
      paymentMethod: 'razorpay',
      currencyCode,
      totalMinor: Number(order.total_minor),
      countryCode,
    }),
  ]);

  return { ok: true, alreadyPaid: false, orderNumber: order.order_number || order.id };
}
