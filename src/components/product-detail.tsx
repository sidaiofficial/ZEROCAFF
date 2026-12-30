'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { pickLocalized, type StoreProduct } from '@/lib/catalog';
import {
  calculateShippingFeeInrPaise,
  defaultShippingZones,
  findShippingZone,
  formatDeliveryEstimate,
  getCountryMeta,
  supportedCountries,
} from '@/lib/shipping';
import { getWorldSelectorCountry } from '@/lib/world-selector';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

export default function ProductDetail({
  product,
  relatedProducts,
}: {
  product: StoreProduct;
  relatedProducts: StoreProduct[];
}) {
  const router = useRouter();
  const { locale, currency, exchangeRates, country: activeCountry, formatMoney, addToBag, setCartOpen, t } = useStore();
  const [selectedImage, setSelectedImage] = useState(product.images[0] || product.image);
  const [quantity, setQuantity] = useState(1);
  const activeCountrySupported = Boolean(getCountryMeta(activeCountry));
  const [country, setCountry] = useState(activeCountrySupported ? activeCountry : 'IN');
  const activeWorldCountry = getWorldSelectorCountry(activeCountry);

  const localizedName = pickLocalized(product.nameMap, locale, product.name);
  const localizedSubtitle = pickLocalized(product.subtitleMap, locale, product.subtitle);
  const localizedDescription = pickLocalized(product.descriptionMap, locale, product.description);
  const localizedIngredients = pickLocalized(product.ingredientsMap, locale, product.ingredients);
  const localizedBadge = pickLocalized(product.badgeMap, locale, product.badge || '');

  const shippingPreview = useMemo(() => {
    const zone = findShippingZone(country, defaultShippingZones);
    if (!zone) return null;
    const calc = calculateShippingFeeInrPaise(
      zone,
      product.priceInrPaise * quantity,
      product.netWeightGrams * quantity,
    );
    return {
      zone,
      feeInrPaise: calc.feeInrPaise,
      qualifiesFree: calc.qualifiesFreeShipping,
      estimate: formatDeliveryEstimate(zone),
    };
  }, [country, product.netWeightGrams, product.priceInrPaise, quantity]);

  function handleBuyNow() {
    addToBag(product.slug, quantity);
    setCartOpen(false);
    router.push('/checkout');
  }

  return (
    <main>
      <SiteHeader />

      <div className="pdp-breadcrumb section-pad-tight">
        <Link href="/#shop" className="text-link-inline">
          <ArrowLeft size={14} />
          {t.backToCollection}
        </Link>
        <span>SKU: {product.sku}</span>
      </div>

      <section className="pdp-section section-pad-tight">
        <div className="pdp-gallery">
          <div className="pdp-main-image">
            <Image
              src={selectedImage}
              alt={localizedName}
              fill
              priority
              sizes="(max-width: 900px) 92vw, 48vw"
              className="pdp-photo"
            />
            {localizedBadge && <span className="product-badge">{localizedBadge}</span>}
          </div>
          {product.images.length > 1 && (
            <div className="pdp-thumbs">
              {product.images.map((imgUrl, idx) => (
                <button
                  type="button"
                  key={`${imgUrl}-${idx}`}
                  className={`pdp-thumb ${selectedImage === imgUrl ? 'is-active' : ''}`}
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <Image src={imgUrl} alt="" fill sizes="110px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <p className="eyebrow">
            <span />
            {product.netWeight} · CAFFEINE-FREE
          </p>
          <h1>{localizedName}</h1>
          {localizedSubtitle && <p className="pdp-subtitle">{localizedSubtitle}</p>}

          <div className="pdp-price-row">
            <strong>{formatMoney(product.priceInrPaise / 100)}</strong>
            <span>{currency === 'INR' ? 'MRP inclusive of GST' : exchangeRates.isLive ? t.liveFxLabel : t.fxNote}</span>
          </div>

          <p className="pdp-description">{localizedDescription}</p>

          <div className="pdp-stock">
            <Check size={14} />
            {product.available
              ? `${t.inStock} (${product.stockQuantity})`
              : t.outOfStock}
          </div>

          <div className="pdp-purchase-row">
            <div className="quantity-control pdp-qty">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stockQuantity), Math.min(20, q + 1)))}
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              type="button"
              className="button button-dark pdp-add-btn"
              disabled={!product.available}
              onClick={() => {
                addToBag(product.slug, quantity);
                setCartOpen(true);
              }}
            >
              {product.available ? t.addToBag : t.outOfStock}
              <ArrowRight size={16} />
            </button>
          </div>

          {product.available && (
            <button type="button" className="product-add-button pdp-buy-now" onClick={handleBuyNow}>
              {t.buyNow}
              <ArrowRight size={16} />
            </button>
          )}

          <div className="pdp-shipping-card">
            <div className="pdp-shipping-header">
              <span>
                <Truck size={15} /> {t.shippingEstimate}
              </span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                aria-label={t.country}
              >
                {supportedCountries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>
            {!activeCountrySupported && activeWorldCountry && (
              <p style={{ fontSize: 11, color: '#8d6c2a', margin: '6px 0 0' }}>
                Direct shipping to {activeWorldCountry.name} is coming soon. Showing estimate for an active destination above.
              </p>
            )}
            {shippingPreview && (
              <div className="pdp-shipping-meta">
                <div>
                  <strong>
                    {shippingPreview.qualifiesFree
                      ? t.freeShipping
                      : formatMoney(shippingPreview.feeInrPaise / 100)}
                  </strong>
                  <span> · {shippingPreview.estimate}</span>
                </div>
                <p>{shippingPreview.zone.duties_note}</p>
              </div>
            )}
          </div>

          <div className="pdp-details-accordion">
            <details open>
              <summary>{t.ingredientsAllergens}</summary>
              <p>{localizedIngredients}</p>
            </details>
            <details>
              <summary>{t.waysToPrepare}</summary>
              <p>
                Enjoy hot or iced as Cappuccino, Latte, Mocha, Iced Coffee, Caramel Macchiato, or Espresso Martini. Watch step-by-step pours in our <Link href="/#film" className="inline-gold-link">Brand Film &amp; Six Recipes</Link>.
              </p>
            </details>
            <details>
              <summary>{t.secureReturns}</summary>
              <p>
                <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                Protected online payments via Razorpay (UPI, cards, netbanking, international cards) and India COD. See our <Link href="/refunds" className="inline-gold-link">returns policy</Link> for sealed consumables.
              </p>
            </details>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="section-pad-tight pdp-related">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <span />
                EXPLORE MORE
              </p>
              <h2>Pair with your ritual</h2>
            </div>
          </div>
          <div className="product-grid">
            {relatedProducts.map((item) => (
              <article className="product-card" key={item.slug}>
                <div className="product-image-wrap product-image-jar">
                  <Link href={`/products/${item.slug}`}>
                    <Image src={item.image} alt={item.name} fill sizes="(max-width: 700px) 90vw, 42vw" className="product-image" />
                  </Link>
                  {item.badge && <span className="product-badge">{item.badge}</span>}
                </div>
                <div className="product-details">
                  <div>
                    <Link href={`/products/${item.slug}`}>
                      <h3>{pickLocalized(item.nameMap, locale, item.name)}</h3>
                    </Link>
                    <p>{item.netWeight}</p>
                  </div>
                  <div className="product-price">
                    <strong>{formatMoney(item.priceInrPaise / 100)}</strong>
                  </div>
                </div>
                <Link href={`/products/${item.slug}`} className="product-add-button">
                  {t.viewDetails}
                  <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
