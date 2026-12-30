'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

export default function CartPage() {
  const { cartItems, subtotalInrPaise, updateQuantity, removeFromBag, formatMoney, hydrated } = useStore();
  const freeThresholdPaise = 199900;
  const remainingPaise = Math.max(0, freeThresholdPaise - subtotalInrPaise);

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <p className="eyebrow"><span />SHOPPING BAG</p>
        <h1 className="page-serif-title">Your <em>bag.</em></h1>

        {hydrated && cartItems.length === 0 ? (
          <div className="panel-card empty-state-panel">
            <ShoppingBag size={42} color="var(--gold)" />
            <p>Your shopping bag is currently empty.</p>
            <div className="row-actions">
              <Link href="/shop" className="button button-gold">Explore Coffee <ArrowRight size={15} /></Link>
              <Link href="/collections/bundles" className="button button-outline">View Bundles</Link>
            </div>
          </div>
        ) : (
          <div className="checkout-grid">
            <div className="panel-card">
              <p className="muted-copy" style={{ marginTop: 0, marginBottom: 18 }}>
                {remainingPaise === 0
                  ? 'Your order qualifies for free domestic India shipping.'
                  : `Add ${formatMoney(remainingPaise / 100)} more to qualify for free domestic India shipping.`}
              </p>
              {cartItems.map(({ product, quantity }) => (
                <div className="cart-line" key={product.slug}>
                  <div className="cart-thumb">
                    <Image src={product.image} alt={product.name} fill sizes="84px" />
                  </div>
                  <div className="cart-line-info">
                    <Link href={`/product/${product.slug}`}><h3>{product.name}</h3></Link>
                    <p>{product.netWeight} · SKU {product.sku}</p>
                    <strong>{formatMoney((product.priceInrPaise * quantity) / 100)}</strong>
                    <div className="quantity-control">
                      <button type="button" onClick={() => updateQuantity(product.slug, -1)} aria-label="Decrease"><Minus size={12} /></button>
                      <span>{quantity}</span>
                      <button type="button" onClick={() => updateQuantity(product.slug, 1)} aria-label="Increase"><Plus size={12} /></button>
                    </div>
                  </div>
                  <button type="button" className="icon-danger-btn" onClick={() => removeFromBag(product.slug)} aria-label={`Remove ${product.name}`}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <aside className="panel-card checkout-summary">
              <h2>Summary</h2>
              <div className="summary-totals">
                <div><span>Subtotal</span><strong>{formatMoney(subtotalInrPaise / 100)}</strong></div>
                <p className="summary-delivery-note">Live shipping rates across 195 countries, taxes, and payment currency are calculated securely at checkout.</p>
                <Link href="/checkout" className="button button-gold checkout-submit-btn" style={{ marginTop: 14 }}>
                  Proceed to Checkout <ArrowRight size={15} />
                </Link>
                <Link href="/shop" className="button button-outline" style={{ width: '100%' }}>
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
