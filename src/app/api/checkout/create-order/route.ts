import { createHmac } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { getSessionUser } from '@/lib/auth';
import { calculateServerQuote, type QuoteLineInput } from '@/lib/pricing';
import { createRazorpayOrder, getRazorpayPublicKey, isRazorpayConfigured } from '@/lib/razorpay';
import { sendAdminNewOrderEmail, sendOrderConfirmationEmail } from '@/lib/email';
import { formatShippingAddressSummary, generateOrderNumber } from '@/lib/orders';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { cleanText, isValidEmail, validateAddress } from '@/lib/validation';
import { safeLocale } from '@/lib/i18n';

export const runtime = 'nodejs';

function signReceipt(orderId: string, orderNumber: string): string {
  const secret = process.env.RAZORPAY_KEY_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return createHmac('sha256', secret).update(`${orderId}:${orderNumber}`).digest('hex').slice(0, 32);
}

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(`create-order:${getClientIp(request)}`, 15, 5 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many checkout attempts. Please wait a few minutes and try again.' },
      { status: 429 },
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Order database is not configured yet. Add Supabase credentials to .env.local.' },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      locale?: string;
      currencyCode?: string;
      paymentMethod?: 'razorpay' | 'cod';
      notes?: string;
      address?: unknown;
      items?: QuoteLineInput[];
    };

    const email = cleanText(body.email, 254).toLowerCase();
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const addressResult = validateAddress(body.address);
    if (!addressResult.ok) {
      return NextResponse.json({ error: addressResult.error }, { status: 400 });
    }

    const paymentMethod = body.paymentMethod === 'cod' ? 'cod' : 'razorpay';
    if (paymentMethod === 'razorpay' && !isRazorpayConfigured()) {
      return NextResponse.json(
        { error: 'Online payments (Razorpay) are not configured yet. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.' },
        { status: 503 },
      );
    }

    const quoteResult = await calculateServerQuote({
      items: body.items ?? [],
      countryCode: addressResult.data.countryCode,
      currencyCode: body.currencyCode || 'INR',
    });

    if (!quoteResult.ok) {
      return NextResponse.json({ error: quoteResult.error }, { status: quoteResult.status });
    }

    const { quote } = quoteResult;
    if (paymentMethod === 'cod' && !quote.codEligible) {
      return NextResponse.json(
        { error: 'Cash on Delivery is only available for eligible domestic India orders.' },
        { status: 400 },
      );
    }

    // Refuse live non-INR online charges if FX rate is only the unrefreshed seed baseline
    if (paymentMethod === 'razorpay' && quote.currencyCode !== 'INR' && !quote.fxIsLive) {
      return NextResponse.json(
        { error: 'Live exchange rates must be synced before accepting foreign-currency payments. Please switch to INR or sync rates in Admin.' },
        { status: 409 },
      );
    }

    const supabase = createSupabaseAdmin();
    const user = await getSessionUser();
    const locale = safeLocale(body.locale);
    const notes = cleanText(body.notes, 500);
    const orderNumber = generateOrderNumber();

    // Reserve inventory atomically for database-backed products
    const reserved: Array<{ productId: string; quantity: number }> = [];
    for (const line of quote.items) {
      if (!line.dbId) {
        for (const r of reserved) {
          await supabase.rpc('restore_product_stock', { p_product_id: r.productId, p_qty: r.quantity });
        }
        return NextResponse.json(
          { error: 'Please run supabase/schema.sql in Supabase to seed active products before placing orders.' },
          { status: 503 },
        );
      }

      const { data: decremented, error: stockErr } = await supabase.rpc('decrement_product_stock', {
        p_product_id: line.dbId,
        p_qty: line.quantity,
      });

      if (stockErr || decremented !== true) {
        for (const r of reserved) {
          await supabase.rpc('restore_product_stock', { p_product_id: r.productId, p_qty: r.quantity });
        }
        return NextResponse.json(
          { error: `Insufficient stock for ${line.name}. Please adjust your bag.` },
          { status: 409 },
        );
      }
      reserved.push({ productId: line.dbId, quantity: line.quantity });
    }

    const restoreAllReserved = async () => {
      for (const r of reserved) {
        await supabase.rpc('restore_product_stock', { p_product_id: r.productId, p_qty: r.quantity });
      }
    };

    // Create internal order record
    const isCod = paymentMethod === 'cod';
    const { data: orderRow, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user?.id ?? null,
        email,
        phone: addressResult.data.phone,
        locale,
        status: isCod ? 'processing' : 'pending',
        payment_method: paymentMethod,
        payment_status: isCod ? 'cod_due' : 'pending',
        currency_code: quote.currencyCode,
        fx_rate_per_inr: quote.fxRatePerInr,
        fx_source: quote.fxSource,
        subtotal_inr_paise: quote.subtotalInrPaise,
        shipping_inr_paise: quote.shippingInrPaise,
        tax_inr_paise: quote.taxIncludedInrPaise,
        total_inr_paise: quote.totalInrPaise,
        subtotal_minor: quote.subtotalMinor,
        shipping_minor: quote.shippingMinor,
        tax_minor: quote.taxMinor,
        total_minor: quote.totalMinor,
        payment_provider: isCod ? 'cod' : 'razorpay',
        shipping_address: addressResult.data,
        shipping_zone_code: quote.zone.code,
        shipping_estimate: quote.shippingEstimate,
        notes,
      })
      .select('id, order_number')
      .single();

    if (orderError || !orderRow) {
      await restoreAllReserved();
      console.error('Order insert failed:', orderError?.message);
      return NextResponse.json({ error: 'Could not create order. Please try again.' }, { status: 500 });
    }

    const { error: itemsError } = await supabase.from('order_items').insert(
      quote.items.map((line) => ({
        order_id: orderRow.id,
        product_id: line.dbId,
        product_slug: line.slug,
        product_name: line.name,
        net_weight_g: line.netWeightGrams,
        quantity: line.quantity,
        unit_price_inr_paise: line.unitPriceInrPaise,
        line_total_inr_paise: line.lineTotalInrPaise,
        unit_price_minor: line.unitPriceMinor,
        line_total_minor: line.lineTotalMinor,
      })),
    );

    if (itemsError) {
      await restoreAllReserved();
      await supabase.from('orders').delete().eq('id', orderRow.id);
      return NextResponse.json({ error: 'Could not save order items.' }, { status: 500 });
    }

    const receiptToken = signReceipt(orderRow.id, orderRow.order_number);

    if (isCod) {
      await supabase.from('order_events').insert({
        order_id: orderRow.id,
        actor_id: user?.id ?? null,
        event_type: 'cod_order_placed',
        note: `Cash on Delivery order created for ${addressResult.data.city}, IN.`,
      });

      await Promise.allSettled([
        sendOrderConfirmationEmail({
          to: email,
          orderNumber: orderRow.order_number,
          orderId: orderRow.id,
          currencyCode: quote.currencyCode,
          subtotalMinor: quote.subtotalMinor,
          shippingMinor: quote.shippingMinor,
          totalMinor: quote.totalMinor,
          paymentMethod: 'cod',
          shippingEstimate: quote.shippingEstimate,
          addressSummary: formatShippingAddressSummary(addressResult.data),
          locale,
          items: quote.items.map((l) => ({
            product_name: l.name,
            quantity: l.quantity,
            line_total_minor: l.lineTotalMinor,
          })),
        }),
        sendAdminNewOrderEmail({
          orderNumber: orderRow.order_number,
          customerEmail: email,
          paymentMethod: 'cod',
          currencyCode: quote.currencyCode,
          totalMinor: quote.totalMinor,
          countryCode: addressResult.data.countryCode,
        }),
      ]);

      return NextResponse.json({
        ok: true,
        paymentMethod: 'cod',
        orderId: orderRow.id,
        orderNumber: orderRow.order_number,
        receiptToken,
      });
    }

    // Create Razorpay order
    try {
      const rzpOrder = await createRazorpayOrder({
        amountMinor: quote.totalMinor,
        currency: quote.currencyCode,
        receipt: orderRow.order_number,
        notes: {
          order_id: orderRow.id,
          order_number: orderRow.order_number,
          country: addressResult.data.countryCode,
        },
      });

      await supabase
        .from('orders')
        .update({ provider_order_id: rzpOrder.id })
        .eq('id', orderRow.id);

      await supabase.from('order_events').insert({
        order_id: orderRow.id,
        actor_id: user?.id ?? null,
        event_type: 'razorpay_order_created',
        note: `Created Razorpay order ${rzpOrder.id}.`,
      });

      return NextResponse.json({
        ok: true,
        paymentMethod: 'razorpay',
        orderId: orderRow.id,
        orderNumber: orderRow.order_number,
        receiptToken,
        razorpay: {
          keyId: getRazorpayPublicKey(),
          orderId: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          prefill: {
            name: addressResult.data.fullName,
            email,
            contact: addressResult.data.phone,
          },
        },
      });
    } catch (rzpErr) {
      await restoreAllReserved();
      await supabase
        .from('orders')
        .update({ status: 'cancelled', payment_status: 'failed', stock_restored: true })
        .eq('id', orderRow.id);
      console.error('Razorpay creation failed:', rzpErr instanceof Error ? rzpErr.message : rzpErr);
      return NextResponse.json(
        {
          error:
            quote.currencyCode !== 'INR'
              ? 'Could not start foreign-currency payment. Ensure international payments are enabled on your Razorpay account, or switch to INR.'
              : 'Could not connect to payment gateway. Please try again.',
        },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error('Create order failed:', err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Unexpected checkout error. Please try again.' }, { status: 500 });
  }
}
