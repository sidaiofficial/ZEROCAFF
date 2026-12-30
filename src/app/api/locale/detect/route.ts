import { NextRequest, NextResponse } from 'next/server';
import { getCountryMeta, supportedCountries } from '@/lib/shipping';
import { detectLocaleFromAcceptLanguage } from '@/lib/i18n';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const geoCountry = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    ''
  )
    .trim()
    .toUpperCase();

  const countryMeta = getCountryMeta(geoCountry) || getCountryMeta('IN')!;
  const acceptLang = request.headers.get('accept-language') || '';
  const detectedLocale = detectLocaleFromAcceptLanguage(acceptLang) || countryMeta.defaultLanguage;

  return NextResponse.json({
    countryCode: countryMeta.code,
    countryName: countryMeta.name,
    locale: detectedLocale,
    currency: countryMeta.defaultCurrency,
    detectedFromGeo: Boolean(getCountryMeta(geoCountry)),
    countriesCount: supportedCountries.length,
  });
}
