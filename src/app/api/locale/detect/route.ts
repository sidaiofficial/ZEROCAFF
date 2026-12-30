import { NextRequest, NextResponse } from 'next/server';
import { supportedCountries } from '@/lib/shipping';
import { detectLocaleFromAcceptLanguage } from '@/lib/i18n';
import { getWorldSelectorCountry, worldSelectorCountries } from '@/lib/world-selector';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const geoCountry = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    ''
  )
    .trim()
    .toUpperCase();

  const detectedCountry = getWorldSelectorCountry(geoCountry);
  const countryMeta = detectedCountry || getWorldSelectorCountry('IN')!;
  const acceptLang = request.headers.get('accept-language') || '';
  const detectedLocale = detectLocaleFromAcceptLanguage(acceptLang) || countryMeta.defaultLanguage;

  return NextResponse.json({
    countryCode: countryMeta.code,
    countryName: countryMeta.name,
    locale: detectedLocale,
    currency: countryMeta.displayCurrency,
    detectedFromGeo: Boolean(detectedCountry),
    countriesCount: worldSelectorCountries.length,
    checkoutCountriesCount: supportedCountries.length,
  });
}
