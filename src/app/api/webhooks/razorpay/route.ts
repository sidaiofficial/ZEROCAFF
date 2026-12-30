import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay';
import { finalizePaidOrder, restoreOrderStockOnce } from '@/lib/orders';
import { sendOrderStatusEmail } from '@/lib/email';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature') || '';

  if (!verifyRazorpayWebhookSignature({ rawBody, signature })) {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string; status?: string } };
        refund?: { entity?: { payment_id?: string } };
      };
    };

    const eventType = payload.event || '';
    const supabase = createSupabaseAdmin();

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const entity = payload.payload?.payment?.entity;
      if (entity?.order_id && entity?.id) {
        const { data: order } = await supabase
          .from('orders')
          .select('id')
          .eq('provider_order_id', entity.order_id)
          .maybeSingle();

        if (order) {
          await finalizePaidOrder({
            orderId: order.id,
            providerPaymentId: entity.id,
            eventSource: 'razorpay_webhook',
          });
        }
      }
    } else if (eventType === 'payment.failed') {
      const entity = payload.payload?.payment?.entity;
      if (entity?.order_id) {
        const { data: order } = await supabase
          .from('orders')
          .select('id, payment_status')
          .eq('provider_order_id', entity.order_id)
          .maybeSingle();

        if (order && order.payment_status !== 'paid') {
          await supabase
            .from('orders')
            .update({ payment_status: 'failed', status: 'cancelled' })
            .eq('id', order.id);
          await restoreOrderStockOnce(order.id);
          await supabase.from('order_events').insert({
            order_id: order.id,
            event_type: 'payment_failed',
            note: `Razorpay payment ${entity.id || ''} failed via webhook.`,
          });
        }
      }
    } else if (eventType === 'refund.processed') {
      const paymentId = payload.payload?.refund?.entity?.payment_id;
      if (paymentId) {
        const { data: order } = await supabase
          .from('orders')
          .select('id, email, order_number')
          .eq('provider_payment_id', paymentId)
          .maybeSingle();

        if (order) {
          await supabase
            .from('orders')
            .update({ status: 'refunded', payment_status: 'refunded' })
            .eq('id', order.id);
          await restoreOrderStockOnce(order.id);
          await supabase.from('order_events').insert({
            order_id: order.id,
            event_type: 'refund_processed',
            note: `Refund processed for payment ${paymentId}.`,
          });
          await sendOrderStatusEmail({
            to: order.email,
            orderNumber: order.order_number || order.id,
            status: 'refunded',
          }).catch(() => {});
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Razorpay webhook error:', err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
