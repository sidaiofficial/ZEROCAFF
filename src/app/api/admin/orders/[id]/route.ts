import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { CACHE_TAGS, invalidateAdminCache, invalidatePublicCaches } from '@/lib/cache';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { sendOrderStatusEmail } from '@/lib/email';
import { restoreOrderStockOnce } from '@/lib/orders';
import { cleanText, isValidOrderStatus, isValidUuid } from '@/lib/validation';

export const runtime = 'nodejs';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid order id.' }, { status: 400 });

  try {
    const body = (await request.json()) as {
      status?: string;
      paymentStatus?: string;
      trackingCarrier?: string;
      trackingNumber?: string;
      notes?: string;
      notifyCustomer?: boolean;
    };

    const supabase = createSupabaseAdmin();
    const { data: existing } = await supabase
      .from('orders')
      .select('id, order_number, email, status, tracking_carrier, tracking_number')
      .eq('id', id)
      .maybeSingle();

    if (!existing) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

    const updates: Record<string, unknown> = {};
    if (body.status !== undefined) {
      if (!isValidOrderStatus(body.status)) {
        return NextResponse.json({ error: 'Invalid order status.' }, { status: 400 });
      }
      updates.status = body.status;
      if (body.status === 'shipped') updates.shipped_at = new Date().toISOString();
    }
    if (
      body.paymentStatus !== undefined &&
      ['pending', 'paid', 'failed', 'refunded', 'cod_due'].includes(body.paymentStatus)
    ) {
      updates.payment_status = body.paymentStatus;
      if (body.paymentStatus === 'paid') updates.paid_at = new Date().toISOString();
    }
    if (body.trackingCarrier !== undefined) updates.tracking_carrier = cleanText(body.trackingCarrier, 80);
    if (body.trackingNumber !== undefined) updates.tracking_number = cleanText(body.trackingNumber, 80);
    if (body.notes !== undefined) updates.notes = cleanText(body.notes, 1000);

    const { data: updated, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (body.status === 'cancelled' || body.status === 'refunded') {
      await restoreOrderStockOnce(id, auth.user.id);
    }

    await supabase.from('order_events').insert({
      order_id: id,
      actor_id: auth.user.id,
      event_type: 'admin_order_updated',
      note: `Status updated to ${updated.status}${updated.tracking_number ? ` · Tracking: ${updated.tracking_number}` : ''}.`,
      metadata: updates,
    });

    if (
      body.notifyCustomer !== false &&
      body.status &&
      body.status !== existing.status &&
      ['processing', 'shipped', 'delivered', 'cancelled', 'refunded'].includes(body.status)
    ) {
      await sendOrderStatusEmail({
        to: updated.email,
        orderNumber: updated.order_number || updated.id,
        status: updated.status,
        trackingCarrier: updated.tracking_carrier,
        trackingNumber: updated.tracking_number,
      }).catch(() => {});
    }

    invalidatePublicCaches([CACHE_TAGS.catalog]);
    invalidateAdminCache();
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid order update payload.' }, { status: 400 });
  }
}
