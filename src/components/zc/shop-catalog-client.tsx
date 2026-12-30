'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, GitCompare, Heart, Plus, Search } from 'lucide-react';
import { pickLocalized, type StoreProduct } from '@/lib/catalog';
import { useStore } from '@/components/store-context';

export default function ShopCatalogClient({
  initialProducts,
  presetFilter = 'all',
}: {
  initialProducts: StoreProduct[];
  presetFilter?: 'all' | 'pouch' | 'jar';
}) {
  const { locale, currency, exchangeRates, formatMoney, addToBag, isWishlisted, toggleWishlist, t } = useStore();
  const [query, setQuery] = useState('');
  const [format, setFormat] = useState<'all' | 'pouch' | 'jar'>(presetFilter);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'weight_desc'>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (format === 'pouch' && !p.slug.includes('pouch')) return false;
      if (format === 'jar' && !p.slug.includes('jar')) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.priceInrPaise - b.priceInrPaise;
      if (sortBy === 'price_desc') return b.priceInrPaise - a.priceInrPaise;
      if (sortBy === 'weight_desc') return b.netWeightGrams - a.netWeightGrams;
      return 0;
    });
  }, [initialProducts, query, format, sortBy]);

  return (
    <>
      <div className="zc-shop-toolbar">
        <div className="zc-shop-search">
          <Search size={15} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, weight, or SKU..."
            aria-label="Search products"
          />
        </div>
        <div className="zc-shop-filters">
          {(['all', 'pouch', 'jar'] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={`chip-btn ${format === f ? 'is-gold-active' : ''}`}
              onClick={() => setFormat(f)}
            >
              {f === 'all' ? 'All Formats' : f === 'pouch' ? '250g Pouch' : '100g Jar'}
            </button>
          ))}
          <select
            className="zc-shop-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="weight_desc">Weight: Largest</option>
          </select>
          <Link href="/compare" className="chip-btn">
            <GitCompare size={13} /> Compare
          </Link>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card empty-state-panel">
          <p>No products match your search criteria.</p>
          <button type="button" className="button button-outline" onClick={() => { setQuery(''); setFormat('all'); }}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filtered.map((product, idx) => {
            const localizedName = pickLocalized(product.nameMap, locale, product.name);
            const localizedBadge = pickLocalized(product.badgeMap, locale, product.badge || '');
            const saved = isWishlisted(product.slug);
            const isJar = product.slug.includes('jar');
            return (
              <article className={`product-card ${idx === 0 ? 'product-card-featured' : ''}`} key={product.slug}>
                <div className={`product-image-wrap ${isJar ? 'product-image-jar' : ''}`}>
                  <Link href={`/product/${product.slug}`} aria-label={localizedName}>
                    <Image
                      src={product.image}
                      alt={localizedName}
                      fill
                      sizes="(max-width: 700px) 90vw, 42vw"
                      className="product-image"
                    />
                  </Link>
                  {localizedBadge && <span className="product-badge">{localizedBadge}</span>}
                  <button
                    type="button"
                    className={`zc-wish-btn ${saved ? 'is-saved' : ''}`}
                    onClick={() => toggleWishlist(product.slug)}
                    aria-label={saved ? `Remove ${localizedName} from wishlist` : `Save ${localizedName} to wishlist`}
                  >
                    <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
                  </button>
                  {product.available && (
                    <button
                      type="button"
                      className="quick-add"
                      onClick={() => addToBag(product.slug)}
                      aria-label={`${t.addToBag}: ${localizedName}`}
                    >
                      <Plus size={20} />
                    </button>
                  )}
                </div>
                <div className="product-details">
                  <div>
                    <Link href={`/product/${product.slug}`}>
                      <h3>{localizedName}</h3>
                    </Link>
                    <p>{product.netWeight} · SKU {product.sku}</p>
                  </div>
                  <div className="product-price">
                    <strong>{formatMoney(product.priceInrPaise / 100)}</strong>
                    <small>{currency === 'INR' ? 'MRP incl. GST' : exchangeRates.isLive ? t.liveFxLabel : t.fxNote}</small>
                  </div>
                </div>
                <div className="product-actions-row">
                  <button
                    type="button"
                    className={`product-add-button ${!product.available ? 'product-add-disabled' : ''}`}
                    disabled={!product.available}
                    onClick={() => addToBag(product.slug)}
                  >
                    {product.available ? t.addToBag : t.outOfStock}
                    {product.available && <ArrowRight size={16} />}
                  </button>
                  <Link href={`/product/${product.slug}`} className="product-detail-link">
                    {t.viewDetails}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
