import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { detectLocaleFromAcceptLanguage, isValidLocale, type LocaleCode } from '@/lib/i18n';
import { getWorldSelectorCountry } from '@/lib/world-selector';

function detectVisitorDefaults(request: NextRequest): {
  locale: LocaleCode;
  currency: string;
  country: string;
} {
  const geoCountry = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    ''
  )
    .trim()
    .toUpperCase();

  const meta = getWorldSelectorCountry(geoCountry) || getWorldSelectorCountry('IN')!;
  const langFromHeader = detectLocaleFromAcceptLanguage(request.headers.get('accept-language') || '');
  return {
    country: meta.code,
    currency: meta.displayCurrency,
    locale: langFromHeader || meta.defaultLanguage,
  };
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check for SEO-friendly localized URL prefix (e.g. /ar, /fr/products/zerocaff-pouch-250g)
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0]?.toLowerCase() ?? '';
  const hasLocalePrefix =
    segments.length > 0 &&
    isValidLocale(firstSegment) &&
    !['api', 'admin', 'account', 'auth', '_next'].includes(firstSegment);

  const requestHeaders = new Headers(request.headers);
  const manualPref = request.cookies.get('zc-manual-pref')?.value === '1';
  const existingLocale = request.cookies.get('zc-locale')?.value;
  const existingCurrency = request.cookies.get('zc-currency')?.value;
  const existingCountry = request.cookies.get('zc-country')?.value;
  const detected = detectVisitorDefaults(request);

  const activeLocale: LocaleCode = hasLocalePrefix
    ? (firstSegment as LocaleCode)
    : isValidLocale(existingLocale)
      ? existingLocale
      : detected.locale;
  const activeCurrency = existingCurrency || detected.currency;
  const activeCountry = existingCountry || detected.country;

  requestHeaders.set('x-zc-locale', activeLocale);
  requestHeaders.set('x-zc-currency', activeCurrency);
  requestHeaders.set('x-zc-country', activeCountry);

  let response: NextResponse;

  if (hasLocalePrefix) {
    const restPath = '/' + segments.slice(1).join('/');
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = restPath === '/' ? '/' : restPath;
    response = NextResponse.rewrite(rewriteUrl, { request: { headers: requestHeaders } });
    // Explicit localized URL sets the page locale cookie
    response.cookies.set('zc-locale', activeLocale, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  } else {
    response = NextResponse.next({ request: { headers: requestHeaders } });
    if (!manualPref && !existingLocale) {
      response.cookies.set('zc-locale', activeLocale, { path: '/', maxAge: 60 * 60 * 24 * 30, sameSite: 'lax' });
    }
    if (!manualPref && !existingCurrency) {
      response.cookies.set('zc-currency', activeCurrency, { path: '/', maxAge: 60 * 60 * 24 * 30, sameSite: 'lax' });
    }
    if (!manualPref && !existingCountry) {
      response.cookies.set('zc-country', activeCountry, { path: '/', maxAge: 60 * 60 * 24 * 30, sameSite: 'lax' });
    }
  }

  // Refresh Supabase session cookies for auth-sensitive routes
  const needsAuthRefresh =
    pathname.startsWith('/account') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/orders') ||
    pathname.startsWith('/api/account') ||
    pathname.startsWith('/api/admin');

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (needsAuthRefresh && url && anonKey) {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    });

    try {
      await supabase.auth.getUser();
    } catch {
      // Allow request to proceed; route handlers enforce strict auth checks.
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|images/|videos/|flags/|favicon.ico|icon.png|apple-icon.png|robots.txt|sitemap.xml).*)',
  ],
};
