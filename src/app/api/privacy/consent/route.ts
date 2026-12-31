import { NextRequest, NextResponse } from 'next/server';
import {
  buildConsentPreferences,
  CONSENT_COOKIE_NAME,
  isValidConsentObject,
} from '@/lib/cookie-consent';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const raw = request.cookies.get(CONSENT_COOKIE_NAME)?.value;
  if (!raw) {
    return NextResponse.json(
      { consent: null },
      { headers: { 'Cache-Control': 'private, no-store, max-age=0' } },
    );
  }
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as unknown;
    if (!isValidConsentObject(parsed)) {
      return NextResponse.json(
        { consent: null },
        { headers: { 'Cache-Control': 'private, no-store, max-age=0' } },
      );
    }
    return NextResponse.json(
      { consent: parsed },
      { headers: { 'Cache-Control': 'private, no-store, max-age=0' } },
    );
  } catch {
    return NextResponse.json(
      { consent: null },
      { headers: { 'Cache-Control': 'private, no-store, max-age=0' } },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      functional?: boolean;
      analytics?: boolean;
      marketing?: boolean;
    };

    const prefs = buildConsentPreferences({
      functional: Boolean(body.functional),
      analytics: Boolean(body.analytics),
      marketing: Boolean(body.marketing),
    });

    const isHttps =
      request.headers.get('x-forwarded-proto') === 'https' ||
      request.nextUrl.protocol === 'https:';

    const response = NextResponse.json(
      { ok: true, consent: prefs },
      { headers: { 'Cache-Control': 'private, no-store, max-age=0' } },
    );

    // Secure HttpOnly server record of GDPR/ePrivacy consent choice (1 year)
    response.cookies.set(CONSENT_COOKIE_NAME, encodeURIComponent(JSON.stringify(prefs)), {
      httpOnly: true,
      secure: isHttps || process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Invalid consent payload.' },
      { status: 400, headers: { 'Cache-Control': 'private, no-store, max-age=0' } },
    );
  }
}
