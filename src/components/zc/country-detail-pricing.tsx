'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Globe2 } from 'lucide-react';
import type { StoreProduct } from '@/lib/catalog';
import { formatPrice, isValidCurrency, type CurrencyCode, type ExchangeRateSnapshot } from '@/lib/currency';
import { useStore } from '@/components/store-context';
import type { ShippingZone } from '@/lib/shipping';

export default function CountryDetailPricing({
  countryCode,
  countryName,
  officialCurrencyCode,
  defaultLanguage,
  products,
  rates,
  zone,
}: {
  countryCode: string;
  countryName: string;
  officialCurrencyCode: string;
  defaultLanguage: string;
  products: StoreProduct[];
  rates: ExchangeRateSnapshot;
  zone: ShippingZone | null;
}) {
  const { applyGlobalPreferences, addToBag, showToast } = useStore();
  const displayCurrency: CurrencyCode = isValidCurrency(officialCurrencyCode)
    ? officialCurrencyCode
    : 'USD';

  function switchStoreToCountry() {
    applyGlobalPreferences({
      country: countryCode,
      currency: displayCurrency,
    });
    showToast(`Store set to ${countryName} (${displayCurrency})`);
  }

  return (
    <div style={{ marginBottom: 38 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 20,
        }}
      >
        <div>
          <h2 className="zc-section-h2" style={{ marginBottom: 4 }}>
            Estimated pricing in {displayCurrency}
          </h2>
          <p className="muted-copy" style={{ margin: 0, fontSize: 12.5 }}>
            Converted from base INR prices using {rates.isLive ? 'live FX exchange rates' : 'baseline FX rates'}.
            Final checkout currency updates automatically based on your preference.
          </p>
        </div>
        <button type="button" className="button button-outline" onClick={switchStoreToCountry}>
          <Globe2 size={15} />
          Shop in {countryName} ({displayCurrency})
        </button>
      </div>

      <div className="zc-editorial-grid">
        {products.map((p) => {
          const baseInr = p.priceInrPaise / 100;
          const converted = formatPrice(baseInr, displayCurrency, rates.rates);
          return (
            <article key={p.slug} className="zc-editorial-card">
              <Link
                href={`/product/${p.slug}`}
                style={{
                  position: 'relative',
                  display: 'block',
                  aspectRatio: '4 / 3',
                  border: '1px solid rgba(201,168,73,.22)',
                  overflow: 'hidden',
                  background: '#080808',
                }}
              >
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  sizes="(max-width: 768px) 92vw, 33vw"
                  style={{ objectFit: 'cover' }}
                />
              </Link>
              <div className="zc-editorial-card-top">
                <span className="zc-editorial-num">{p.netWeight}</span>
                <span className="zc-editorial-tag">{p.available ? 'IN STOCK' : 'OUT OF STOCK'}</span>
              </div>
              <h3>{p.name}</h3>
              <p style={{ color: '#c9a849', fontFamily: 'var(--serif)', fontSize: 24, margin: 0 }}>
                {converted}
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                <button
                  type="button"
                  className="button button-gold"
                  disabled={!p.available}
                  onClick={() => addToBag(p.slug, 1)}
                >
                  Add to Bag
                </button>
                <Link href={`/product/${p.slug}`} className="button button-outline">
                  Details
                  <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {zone && (
        <div className="panel-card" style={{ marginTop: 24 }}>
          <h3 style={{ fontFamily: 'var(--serif)', fontWeight: 400, fontSize: 22, margin: '0 0 10px' }}>
            Shipping estimate to {countryName} ({zone.name})
          </h3>
          <p className="muted-copy" style={{ margin: 0, lineHeight: 1.75 }}>
            Base parcel shipping (up to 250 g):{' '}
            <strong style={{ color: '#c9a849' }}>
              {formatPrice(zone.base_fee_inr_paise / 100, displayCurrency, rates.rates)}
            </strong>
            {zone.per_extra_250g_inr_paise > 0
              ? ` · Each extra 250 g: ${formatPrice(zone.per_extra_250g_inr_paise / 100, displayCurrency, rates.rates)}`
              : ''}
            {zone.free_shipping_threshold_inr_paise !== null
              ? ` · Free shipping threshold: ${formatPrice(zone.free_shipping_threshold_inr_paise / 100, displayCurrency, rates.rates)}`
              : ''}
            {' · '}Default locale code: <strong>{defaultLanguage.toUpperCase()}</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
