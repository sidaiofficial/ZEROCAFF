import { randomBytes, createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { sendNewsletterConfirmationEmail } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { isValidEmail } from '@/lib/validation';
import { safeLocale } from '@/lib/i18n';
import { siteConfig } from '@/lib/site';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(`newsletter:${getClientIp(request)}`, 6, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many signup requests. Please wait a few minutes.' },
      { status: 429 },
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Newsletter database is not configured yet.' },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as { email?: string; consent?: boolean; locale?: string };
    const email = body.email?.trim().toLowerCase() ?? '';

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (body.consent !== true) {
      return NextResponse.json(
        { error: 'Please confirm that you want to receive email updates.' },
        { status: 400 },
      );
    }

    const supabase = createSupabaseAdmin();
    const rawConfirmToken = randomBytes(32).toString('hex');
    const confirmTokenHash = createHash('sha256').update(rawConfirmToken).digest('hex');
    const rawUnsubToken = randomBytes(32).toString('hex');
    const unsubTokenHash = createHash('sha256').update(rawUnsubToken).digest('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const { error: dbError } = await supabase.from('newsletter_subscribers').upsert(
      {
        email,
        locale: safeLocale(body.locale),
        consent_at: new Date().toISOString(),
        confirmation_token_hash: confirmTokenHash,
        unsubscribe_token_hash: unsubTokenHash,
        token_expires_at: expiresAt,
        confirmed_at: null,
        unsubscribed_at: null,
        consent_source: 'website_footer',
      },
      { onConflict: 'email' },
    );

    if (dbError) {
      console.error('Newsletter save failed:', dbError.message);
      return NextResponse.json({ error: 'We could not save your request. Please try again.' }, { status: 500 });
    }

    const baseUrl = (process.env.NEWSLETTER_CONFIRMATION_BASE_URL || siteConfig.url).replace(/\/$/, '');
    const confirmUrl = `${baseUrl}/api/newsletter/confirm?token=${rawConfirmToken}`;
    const unsubscribeUrl = `${baseUrl}/api/newsletter/unsubscribe?token=${rawUnsubToken}`;

    const sent = await sendNewsletterConfirmationEmail({ to: email, confirmUrl, unsubscribeUrl });
    if (!sent.ok) {
      return NextResponse.json(
        { error: 'We saved your request, but could not send the confirmation email. Verify Resend configuration.' },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, message: 'Please check your inbox to confirm your email.' });
  } catch (error) {
    console.error('Newsletter route failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
