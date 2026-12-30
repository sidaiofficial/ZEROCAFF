import { Resend } from 'resend';
import { formatMinorAmount, type CurrencyCode } from '@/lib/currency';
import { absoluteUrl, siteConfig } from '@/lib/site';
import { escapeHtml } from '@/lib/validation';

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return null;
  return { resend: new Resend(apiKey), from };
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

function wrapEmailLayout(contentHtml: string, footerNote = ''): string {
  return `
  <!doctype html>
  <html lang="en">
    <body style="margin:0;padding:0;background:#f7f5ef;font-family:'DM Sans',Arial,sans-serif;color:#171512;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f5ef;padding:32px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fffefa;border:1px solid #e8e3d8;">
              <tr>
                <td style="padding:28px 34px;background:#000000;text-align:center;">
                  <img src="${escapeHtml(absoluteUrl('/images/zerocaff-logo.png'))}" alt="ZEROCAFF" width="56" height="56" style="display:block;margin:0 auto 10px;border:0;outline:none;text-decoration:none;" />
                  <div style="font-size:18px;font-weight:700;letter-spacing:4px;color:#e7c977;">ZEROCAFF</div>
                  <div style="font-size:9px;letter-spacing:2.4px;color:#b4ac9e;margin-top:6px;">SAY NO TO CAFFEINE</div>
                </td>
              </tr>
              <tr>
                <td style="padding:36px 34px;font-size:14px;line-height:1.75;color:#33302a;">
                  ${contentHtml}
                </td>
              </tr>
              <tr>
                <td style="padding:22px 34px;border-top:1px solid #e8e3d8;background:#f7f5ef;font-size:11px;color:#807b70;text-align:center;line-height:1.6;">
                  ${footerNote}
                  <div>© ${new Date().getFullYear()} ${escapeHtml(siteConfig.legalEntity)} · <a href="${siteConfig.url}" style="color:#9a752d;text-decoration:none;">${escapeHtml(siteConfig.url.replace(/^https?:\/\//, ''))}</a></div>
                  <div style="margin-top:4px;">Need help? <a href="mailto:${escapeHtml(siteConfig.supportEmail)}" style="color:#9a752d;text-decoration:none;">${escapeHtml(siteConfig.supportEmail)}</a></div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

export async function sendNewsletterConfirmationEmail({
  to,
  confirmUrl,
  unsubscribeUrl,
}: {
  to: string;
  confirmUrl: string;
  unsubscribeUrl: string;
}) {
  const client = getResendClient();
  if (!client) return { ok: false as const, error: 'Resend is not configured.' };

  const html = wrapEmailLayout(
    `
      <p style="font-size:10px;letter-spacing:2px;color:#98752e;text-transform:uppercase;margin:0 0 12px;">Double opt-in</p>
      <h1 style="font-family:Georgia,serif;font-weight:400;font-size:30px;margin:0 0 16px;color:#171512;">One last step.</h1>
      <p style="margin:0 0 24px;">Please confirm that you would like to receive product news, new releases, and occasional notes from ZEROCAFF.</p>
      <p style="margin:0 0 26px;">
        <a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:14px 26px;background:#171512;color:#f6e1a2;text-decoration:none;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:600;">Confirm my email</a>
      </p>
      <p style="font-size:12px;color:#807b70;margin:0;">This link expires in 24 hours. If you did not request these updates, you can safely ignore this email.</p>
    `,
    `<div style="margin-bottom:8px;"><a href="${escapeHtml(unsubscribeUrl)}" style="color:#807b70;text-decoration:underline;">Unsubscribe anytime</a></div>`,
  );

  const { error } = await client.resend.emails.send({
    from: client.from,
    to,
    subject: 'Confirm your ZEROCAFF updates',
    html,
  });

  return error ? { ok: false as const, error: error.message } : { ok: true as const };
}

export type OrderEmailItem = {
  product_name: string;
  quantity: number;
  line_total_minor: number;
};

export async function sendOrderConfirmationEmail({
  to,
  orderNumber,
  orderId,
  currencyCode,
  subtotalMinor,
  shippingMinor,
  totalMinor,
  paymentMethod,
  shippingEstimate,
  addressSummary,
  items,
  locale = 'en',
}: {
  to: string;
  orderNumber: string;
  orderId: string;
  currencyCode: CurrencyCode;
  subtotalMinor: number;
  shippingMinor: number;
  totalMinor: number;
  paymentMethod: 'razorpay' | 'cod';
  shippingEstimate: string;
  addressSummary: string;
  items: OrderEmailItem[];
  locale?: string;
}) {
  const client = getResendClient();
  if (!client) return { ok: false as const, error: 'Resend is not configured.' };

  const subjectByLocale: Record<string, string> = {
    hi: `ऑर्डर ${orderNumber} कन्फ़र्म — ZEROCAFF`,
    es: `Pedido ${orderNumber} confirmado — ZEROCAFF`,
    fr: `Commande ${orderNumber} confirmée — ZEROCAFF`,
    de: `Bestellung ${orderNumber} bestätigt — ZEROCAFF`,
    ar: `تم تأكيد الطلب ${orderNumber} — ZEROCAFF`,
    he: `הזמנה ${orderNumber} אושרה — ZEROCAFF`,
    zh: `订单 ${orderNumber} 已确认 — ZEROCAFF`,
    ja: `ご注文 ${orderNumber} を承りました — ZEROCAFF`,
    pt: `Pedido ${orderNumber} confirmado — ZEROCAFF`,
    ru: `Заказ ${orderNumber} подтверждён — ZEROCAFF`,
    it: `Ordine ${orderNumber} confermato — ZEROCAFF`,
    ko: `주문 ${orderNumber} 확인됨 — ZEROCAFF`,
    nl: `Bestelling ${orderNumber} bevestigd — ZEROCAFF`,
    tr: `Sipariş ${orderNumber} onaylandı — ZEROCAFF`,
  };
  const isRtl = locale === 'ar' || locale === 'he';

  const rows = items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #e8e3d8;">${escapeHtml(item.product_name)} × ${item.quantity}</td>
        <td style="padding:10px 0;border-bottom:1px solid #e8e3d8;text-align:right;white-space:nowrap;">${escapeHtml(formatMinorAmount(item.line_total_minor, currencyCode))}</td>
      </tr>`,
    )
    .join('');

  const orderUrl = absoluteUrl(`/orders/confirmation?order=${encodeURIComponent(orderId)}`);
  const paymentNote =
    paymentMethod === 'cod'
      ? 'Cash on Delivery — payable when your parcel arrives.'
      : 'Paid online securely via Razorpay.';

  const html = wrapEmailLayout(`<div dir="${isRtl ? 'rtl' : 'ltr'}" style="text-align:${isRtl ? 'right' : 'left'};">
    <p style="font-size:10px;letter-spacing:2px;color:#98752e;text-transform:uppercase;margin:0 0 10px;">Order confirmed</p>
    <h1 style="font-family:Georgia,serif;font-weight:400;font-size:28px;margin:0 0 12px;color:#171512;">Thank you for your order.</h1>
    <p style="margin:0 0 22px;">Order <strong>${escapeHtml(orderNumber)}</strong> is confirmed and being prepared with care.</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e8e3d8;font-size:13px;">
      ${rows}
      <tr>
        <td style="padding:10px 0;color:#807b70;">Subtotal</td>
        <td style="padding:10px 0;text-align:right;">${escapeHtml(formatMinorAmount(subtotalMinor, currencyCode))}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#807b70;">Shipping</td>
        <td style="padding:6px 0;text-align:right;">${shippingMinor === 0 ? 'Free' : escapeHtml(formatMinorAmount(shippingMinor, currencyCode))}</td>
      </tr>
      <tr>
        <td style="padding:12px 0;border-top:1px solid #171512;font-weight:700;">Total</td>
        <td style="padding:12px 0;border-top:1px solid #171512;text-align:right;font-weight:700;font-family:Georgia,serif;font-size:18px;">${escapeHtml(formatMinorAmount(totalMinor, currencyCode))}</td>
      </tr>
    </table>
    <div style="margin:24px 0;padding:16px;background:#f7f5ef;font-size:12px;line-height:1.7;">
      <div><strong>Payment:</strong> ${escapeHtml(paymentNote)}</div>
      <div><strong>Estimated delivery:</strong> ${escapeHtml(shippingEstimate)}</div>
      <div style="margin-top:6px;"><strong>Delivering to:</strong> ${escapeHtml(addressSummary)}</div>
    </div>
    <p style="margin:0;"><a href="${escapeHtml(orderUrl)}" style="display:inline-block;padding:13px 24px;background:#171512;color:#f6e1a2;text-decoration:none;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:600;">View order receipt</a></p>
  </div>`);

  const { error } = await client.resend.emails.send({
    from: client.from,
    to,
    subject: subjectByLocale[locale] || `Order ${orderNumber} confirmed — ZEROCAFF`,
    html,
  });

  return error ? { ok: false as const, error: error.message } : { ok: true as const };
}

export async function sendAdminNewOrderEmail({
  orderNumber,
  customerEmail,
  paymentMethod,
  currencyCode,
  totalMinor,
  countryCode,
}: {
  orderNumber: string;
  customerEmail: string;
  paymentMethod: string;
  currencyCode: CurrencyCode;
  totalMinor: number;
  countryCode: string;
}) {
  const client = getResendClient();
  const to = process.env.ADMIN_NOTIFICATION_EMAIL || siteConfig.supportEmail;
  if (!client || !to) return { ok: false as const };

  const adminUrl = absoluteUrl('/admin');
  const html = wrapEmailLayout(`
    <p style="font-size:10px;letter-spacing:2px;color:#98752e;text-transform:uppercase;margin:0 0 10px;">New order alert</p>
    <h1 style="font-family:Georgia,serif;font-weight:400;font-size:26px;margin:0 0 16px;">${escapeHtml(orderNumber)}</h1>
    <p style="margin:0 0 16px;"><strong>Customer:</strong> ${escapeHtml(customerEmail)}<br/><strong>Destination:</strong> ${escapeHtml(countryCode)}<br/><strong>Payment:</strong> ${escapeHtml(paymentMethod.toUpperCase())}<br/><strong>Total:</strong> ${escapeHtml(formatMinorAmount(totalMinor, currencyCode))}</p>
    <p style="margin:0;"><a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:12px 22px;background:#bd963e;color:#111;text-decoration:none;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:700;">Open Admin Dashboard</a></p>
  `);

  const { error } = await client.resend.emails.send({
    from: client.from,
    to,
    subject: `[New Order] ${orderNumber} (${countryCode})`,
    html,
  });

  return error ? { ok: false as const, error: error.message } : { ok: true as const };
}

export async function sendOrderStatusEmail({
  to,
  orderNumber,
  status,
  trackingCarrier,
  trackingNumber,
}: {
  to: string;
  orderNumber: string;
  status: string;
  trackingCarrier?: string;
  trackingNumber?: string;
}) {
  const client = getResendClient();
  if (!client) return { ok: false as const };

  const headlineMap: Record<string, string> = {
    processing: 'Your order is being prepared.',
    shipped: 'Your order is on its way.',
    delivered: 'Your order has been delivered.',
    cancelled: 'Your order has been cancelled.',
    refunded: 'Your refund has been initiated.',
  };

  const trackingBlock =
    trackingCarrier || trackingNumber
      ? `<div style="margin:18px 0;padding:14px 16px;background:#f7f5ef;font-size:13px;"><strong>Carrier:</strong> ${escapeHtml(trackingCarrier || 'Courier')}<br/><strong>Tracking number:</strong> ${escapeHtml(trackingNumber || 'Pending')}</div>`
      : '';

  const html = wrapEmailLayout(`
    <p style="font-size:10px;letter-spacing:2px;color:#98752e;text-transform:uppercase;margin:0 0 10px;">Order update · ${escapeHtml(status.toUpperCase())}</p>
    <h1 style="font-family:Georgia,serif;font-weight:400;font-size:26px;margin:0 0 14px;">${escapeHtml(headlineMap[status] || 'Order status updated.')}</h1>
    <p style="margin:0 0 16px;">Order <strong>${escapeHtml(orderNumber)}</strong> is now marked <strong>${escapeHtml(status)}</strong>.</p>
    ${trackingBlock}
    <p style="margin:18px 0 0;"><a href="${escapeHtml(absoluteUrl('/account'))}" style="display:inline-block;padding:12px 22px;background:#171512;color:#f6e1a2;text-decoration:none;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:600;">View order history</a></p>
  `);

  const { error } = await client.resend.emails.send({
    from: client.from,
    to,
    subject: `Order ${orderNumber} update: ${status}`,
    html,
  });

  return error ? { ok: false as const, error: error.message } : { ok: true as const };
}

export async function sendContactEmails({
  name,
  email,
  subject,
  orderNumber,
  message,
}: {
  name: string;
  email: string;
  subject: string;
  orderNumber?: string;
  message: string;
}) {
  const client = getResendClient();
  if (!client) return { ok: false as const };

  const adminTo = process.env.ADMIN_NOTIFICATION_EMAIL || siteConfig.supportEmail;
  const adminHtml = wrapEmailLayout(`
    <p style="font-size:10px;letter-spacing:2px;color:#98752e;text-transform:uppercase;margin:0 0 10px;">Customer inquiry</p>
    <h1 style="font-family:Georgia,serif;font-weight:400;font-size:24px;margin:0 0 14px;">${escapeHtml(subject)}</h1>
    <p style="margin:0 0 14px;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})<br/>${orderNumber ? `<strong>Order:</strong> ${escapeHtml(orderNumber)}<br/>` : ''}</p>
    <div style="padding:16px;background:#f7f5ef;white-space:pre-wrap;font-size:13px;">${escapeHtml(message)}</div>
  `);

  const ackHtml = wrapEmailLayout(`
    <p style="font-size:10px;letter-spacing:2px;color:#98752e;text-transform:uppercase;margin:0 0 10px;">Message received</p>
    <h1 style="font-family:Georgia,serif;font-weight:400;font-size:26px;margin:0 0 14px;">We received your note.</h1>
    <p style="margin:0 0 14px;">Hi ${escapeHtml(name)}, thank you for reaching out to ZEROCAFF regarding <strong>${escapeHtml(subject)}</strong>. Our team will respond within 1–2 business days.</p>
  `);

  const [adminResult] = await Promise.all([
    client.resend.emails.send({ from: client.from, to: adminTo, replyTo: email, subject: `[Contact] ${subject}`, html: adminHtml }),
    client.resend.emails.send({ from: client.from, to: email, subject: 'We received your message — ZEROCAFF', html: ackHtml }),
  ]);

  return adminResult.error ? { ok: false as const, error: adminResult.error.message } : { ok: true as const };
}
