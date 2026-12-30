import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { fetchRazorpayPayment, verifyRazorpayCheckoutSignature } from '@/lib/razorpay';
import { finalizePaidOrder } from '@/lib/orders';
import { isValidUuid } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Server is not configured.' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      orderId?: string;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    };

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;
    if (!orderId || !isValidUuid(orderId) || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json({ error: 'Incomplete payment verification payload.' }, { status: 400 });
    }

    const isValidSig = verifyRazorpayCheckoutSignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    });

    if (!isValidSig) {
      return NextResponse.json({ error: 'Payment signature verification failed.' }, { status: 400 });
    }

    const supabase = createSupabaseAdmin();
    const { data: order } = await supabase
      .from('orders')
      .select('id, provider_order_id, total_minor, currency_code')
      .eq('id', orderId)
      .maybeSingle();

    if (!order || order.provider_order_id !== razorpayOrderId) {
      return NextResponse.json({ error: 'Order mismatch.' }, { status: 400 });
    }

    // Cross-check payment directly with Razorpay API to guarantee captured amount/currency match
    const payment = await fetchRazorpayPayment(razorpayPaymentId);
    if (
      payment.order_id !== razorpayOrderId ||
      Number(payment.amount) !== Number(order.total_minor) ||
      payment.currency.toUpperCase() !== String(order.currency_code).trim().toUpperCase() ||
      (payment.status !== 'captured' && payment.status !== 'authorized')
    ) {
      return NextResponse.json({ error: 'Payment amount or status did not match order.' }, { status: 409 });
    }

    const finalized = await finalizePaidOrder({
      orderId: order.id,
      providerPaymentId: razorpayPaymentId,
      providerSignature: razorpaySignature,
      eventSource: 'checkout_verify',
    });

    if (!finalized.ok) {
      return NextResponse.json({ error: finalized.error }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      orderNumber: finalized.orderNumber,
      alreadyPaid: finalized.alreadyPaid,
    });
  } catch (err) {
    console.error('Payment verify error:', err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Payment verification failed.' }, { status: 500 });
  }
}
