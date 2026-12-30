import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { sendContactEmails } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { cleanText, isValidEmail } from '@/lib/validation';
import { safeLocale } from '@/lib/i18n';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(`contact:${getClientIp(request)}`, 5, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many messages sent recently. Please try again later.' },
      { status: 429 },
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      orderNumber?: string;
      message?: string;
      locale?: string;
    };

    const name = cleanText(body.name, 120);
    const email = cleanText(body.email, 254).toLowerCase();
    const subject = cleanText(body.subject, 160);
    const orderNumber = cleanText(body.orderNumber, 40);
    const message = cleanText(body.message, 3000);

    if (name.length < 2) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
    if (!isValidEmail(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    if (subject.length < 3) return NextResponse.json({ error: 'Please enter a subject.' }, { status: 400 });
    if (message.length < 10) return NextResponse.json({ error: 'Please include a short message (at least 10 characters).' }, { status: 400 });

    if (isSupabaseAdminConfigured()) {
      const supabase = createSupabaseAdmin();
      await supabase.from('contact_messages').insert({
        name,
        email,
        subject,
        order_number: orderNumber,
        message,
        locale: safeLocale(body.locale),
      });
    }

    await sendContactEmails({ name, email, subject, orderNumber, message }).catch(() => {});

    return NextResponse.json({
      ok: true,
      message: 'Thank you for reaching out. Our team will reply within 1–2 business days.',
    });
  } catch {
    return NextResponse.json({ error: 'Could not send your message. Please try again.' }, { status: 500 });
  }
}
