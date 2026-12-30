'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart, Trash2 } from 'lucide-react';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

export default function WishlistPage() {
  const { products, wishlist, toggleWishlist, addToBag, formatMoney, hydrated } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.slug));

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <p className="eyebrow"><span />SAVED ITEMS</p>
        <h1 className="page-serif-title">Your <em>wishlist.</em></h1>

        {hydrated && savedProducts.length === 0 ? (
          <div className="panel-card empty-state-panel">
            <Heart size={40} color="var(--gold)" />
            <p>You haven&apos;t saved any ZEROCAFF formats yet.</p>
            <Link href="/shop" className="button button-gold">Browse Collection <ArrowRight size={15} /></Link>
          </div>
        ) : (
          <div className="product-grid">
            {savedProducts.map((product) => (
              <article className="product-card" key={product.slug}>
                <div className="product-image-wrap" style={{ height: 340 }}>
                  <Link href={`/product/${product.slug}`}>
                    <Image src={product.image} alt={product.name} fill sizes="(max-width: 700px) 92vw, 42vw" className="product-image" />
                  </Link>
                  <button
                    type="button"
                    className="zc-wish-btn is-saved"
                    onClick={() => toggleWishlist(product.slug)}
                    aria-label={`Remove ${product.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="product-details">
                  <div>
                    <Link href={`/product/${product.slug}`}><h3>{product.name}</h3></Link>
                    <p>{product.netWeight} · {product.sku}</p>
                  </div>
                  <div className="product-price">
                    <strong>{formatMoney(product.priceInrPaise / 100)}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="button button-gold"
                  style={{ width: '100%', justifyContent: 'space-between' }}
                  disabled={!product.available}
                  onClick={() => addToBag(product.slug, 1)}
                >
                  {product.available ? 'Move to Bag' : 'Out of Stock'}
                  <ArrowRight size={15} />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
