import { getServerCatalog, getServerExchangeRates, getServerShippingZones } from '@/lib/server-data';
import {
  convertInrPaiseToMinor,
  isValidCurrency,
  type CurrencyCode,
} from '@/lib/currency';
import {
  calculateShippingFeeInrPaise,
  findShippingZone,
  formatDeliveryEstimate,
  type ShippingZone,
} from '@/lib/shipping';

export type QuoteLineInput = {
  slug: string;
  quantity: number;
};

export type ComputedLine = {
  dbId?: string;
  slug: string;
  name: string;
  netWeightGrams: number;
  quantity: number;
  unitPriceInrPaise: number;
  lineTotalInrPaise: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
  image: string;
  stockQuantity: number;
};

export type ServerQuote = {
  items: ComputedLine[];
  countryCode: string;
  currencyCode: CurrencyCode;
  fxRatePerInr: number;
  fxSource: string;
  fxIsLive: boolean;
  zone: ShippingZone;
  shippingEstimate: string;
  qualifiesFreeShipping: boolean;
  amountToFreeInrPaise: number | null;
  totalWeightGrams: number;
  subtotalInrPaise: number;
  shippingInrPaise: number;
  /** Embedded GST component for India (MRP is tax-inclusive); 0 for zero-rated exports. */
  taxIncludedInrPaise: number;
  totalInrPaise: number;
  subtotalMinor: number;
  shippingMinor: number;
  taxMinor: number;
  totalMinor: number;
  taxLabel: string;
  codEligible: boolean;
};

export async function calculateServerQuote({
  items,
  countryCode,
  currencyCode,
}: {
  items: QuoteLineInput[];
  countryCode: string;
  currencyCode: string;
}): Promise<{ ok: true; quote: ServerQuote } | { ok: false; error: string; status: number }> {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'Your bag is empty.', status: 400 };
  }
  if (items.length > 25) {
    return { ok: false, error: 'Too many distinct items in one order.', status: 400 };
  }

  const normalizedCountry = countryCode.trim().toUpperCase();
  const normalizedCurrency: CurrencyCode = isValidCurrency(currencyCode) ? currencyCode : 'INR';

  const [catalog, fxSnapshot, zones] = await Promise.all([
    getServerCatalog(),
    getServerExchangeRates(),
    getServerShippingZones(),
  ]);

  const zone = findShippingZone(normalizedCountry, zones);
  if (!zone) {
    return {
      ok: false,
      error: `Shipping is not yet enabled for ${normalizedCountry}. Contact support for a custom freight quote.`,
      status: 400,
    };
  }

  // Merge duplicate slugs cleanly
  const aggregated = new Map<string, number>();
  for (const rawLine of items) {
    const slug = typeof rawLine.slug === 'string' ? rawLine.slug.trim() : '';
    const qty = Math.floor(Number(rawLine.quantity));
    if (!slug || !Number.isFinite(qty) || qty < 1 || qty > 50) {
      return { ok: false, error: 'Invalid cart item quantity.', status: 400 };
    }
    aggregated.set(slug, Math.min(50, (aggregated.get(slug) ?? 0) + qty));
  }

  const fxRatePerInr = normalizedCurrency === 'INR' ? 1 : fxSnapshot.rates[normalizedCurrency];
  const computedLines: ComputedLine[] = [];
  let subtotalInrPaise = 0;
  let totalWeightGrams = 0;

  for (const [slug, quantity] of aggregated.entries()) {
    const product = catalog.find((p) => p.slug === slug);
    if (!product || !product.available) {
      return {
        ok: false,
        error: `One of the items in your bag (${slug}) is currently unavailable.`,
        status: 409,
      };
    }
    if (quantity > product.stockQuantity) {
      return {
        ok: false,
        error: `Only ${product.stockQuantity} left in stock for ${product.name} (${product.netWeight}).`,
        status: 409,
      };
    }

    const lineTotalInrPaise = product.priceInrPaise * quantity;
    const unitPriceMinor = convertInrPaiseToMinor(product.priceInrPaise, normalizedCurrency, fxRatePerInr);
    const lineTotalMinor = unitPriceMinor * quantity;

    subtotalInrPaise += lineTotalInrPaise;
    totalWeightGrams += product.netWeightGrams * quantity;

    computedLines.push({
      dbId: product.dbId,
      slug: product.slug,
      name: `${product.name} (${product.netWeight})`,
      netWeightGrams: product.netWeightGrams,
      quantity,
      unitPriceInrPaise: product.priceInrPaise,
      lineTotalInrPaise,
      unitPriceMinor,
      lineTotalMinor,
      image: product.image,
      stockQuantity: product.stockQuantity,
    });
  }

  const shippingCalc = calculateShippingFeeInrPaise(zone, subtotalInrPaise, totalWeightGrams);
  const shippingInrPaise = shippingCalc.feeInrPaise;

  // On Indian retail MRP, GST is embedded (tax-inclusive). Exports are zero-rated (DAP).
  const gstBps = Math.max(0, Math.min(2800, Number(process.env.INDIA_GST_RATE_BPS ?? 500)));
  const isIndia = normalizedCountry === 'IN';
  const taxIncludedInrPaise = isIndia
    ? Math.round((subtotalInrPaise * gstBps) / (10000 + gstBps))
    : 0;

  const totalInrPaise = subtotalInrPaise + shippingInrPaise;
  const subtotalMinor = computedLines.reduce((sum, l) => sum + l.lineTotalMinor, 0);
  const shippingMinor = convertInrPaiseToMinor(shippingInrPaise, normalizedCurrency, fxRatePerInr);
  const taxMinor = isIndia
    ? convertInrPaiseToMinor(taxIncludedInrPaise, normalizedCurrency, fxRatePerInr)
    : 0;
  const totalMinor = subtotalMinor + shippingMinor;

  const codEnabledGlobal = process.env.ENABLE_INDIA_COD !== 'false';
  const codEligible = isIndia && zone.cod_available && codEnabledGlobal;

  return {
    ok: true,
    quote: {
      items: computedLines,
      countryCode: normalizedCountry,
      currencyCode: normalizedCurrency,
      fxRatePerInr,
      fxSource: normalizedCurrency === 'INR' ? 'base_inr' : fxSnapshot.source,
      fxIsLive: normalizedCurrency === 'INR' ? true : fxSnapshot.isLive,
      zone,
      shippingEstimate: formatDeliveryEstimate(zone),
      qualifiesFreeShipping: shippingCalc.qualifiesFreeShipping,
      amountToFreeInrPaise: shippingCalc.amountToFreeInrPaise,
      totalWeightGrams,
      subtotalInrPaise,
      shippingInrPaise,
      taxIncludedInrPaise,
      totalInrPaise,
      subtotalMinor,
      shippingMinor,
      taxMinor,
      totalMinor,
      taxLabel: isIndia
        ? `Includes ${(gstBps / 100).toFixed(gstBps % 100 === 0 ? 0 : 1)}% GST in MRP`
        : 'Zero-rated export (duties/VAT may apply on delivery)',
      codEligible,
    },
  };
}
