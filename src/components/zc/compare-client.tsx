'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { StoreProduct } from '@/lib/catalog';
import { useStore } from '@/components/store-context';

export default function CompareClient({ products }: { products: StoreProduct[] }) {
  const { formatMoney, addToBag, setCartOpen } = useStore();

  return (
    <div className="panel-card table-scroll">
      <table className="zc-compare-table">
        <thead>
          <tr>
            <th>Feature</th>
            {products.map((p) => (
              <td key={p.slug} style={{ minWidth: 220 }}>
                <div style={{ position: 'relative', width: 120, height: 120, marginBottom: 12, border: '1px solid var(--gold-line)' }}>
                  <Image src={p.image} alt={p.name} fill sizes="120px" style={{ objectFit: 'cover' }} />
                </div>
                <strong style={{ fontSize: 16, fontFamily: 'var(--serif)', display: 'block', color: 'var(--text)' }}>
                  {p.name}
                </strong>
                <small style={{ color: 'var(--muted)' }}>{p.netWeight}</small>
              </td>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Price</th>
            {products.map((p) => (
              <td key={p.slug}>
                <strong style={{ color: 'var(--gold)', fontSize: 20, fontFamily: 'var(--serif)' }}>
                  {formatMoney(p.priceInrPaise / 100)}
                </strong>
              </td>
            ))}
          </tr>
          <tr>
            <th>Net Weight</th>
            {products.map((p) => <td key={p.slug}>{p.netWeight}</td>)}
          </tr>
          <tr>
            <th>Price per 100 g</th>
            {products.map((p) => (
              <td key={p.slug}>
                {formatMoney(((p.priceInrPaise / 100) / p.netWeightGrams) * 100)}
              </td>
            ))}
          </tr>
          <tr>
            <th>Caffeine</th>
            {products.map((p) => <td key={p.slug}>0 mg (Caffeine-free)</td>)}
          </tr>
          <tr>
            <th>SKU</th>
            {products.map((p) => <td key={p.slug}>{p.sku}</td>)}
          </tr>
          <tr>
            <th>Ingredients</th>
            {products.map((p) => <td key={p.slug}>{p.ingredients}</td>)}
          </tr>
          <tr>
            <th>Availability</th>
            {products.map((p) => (
              <td key={p.slug} style={{ color: p.available ? '#86efac' : '#fca5a5' }}>
                {p.available ? `In stock (${p.stockQuantity})` : 'Out of stock'}
              </td>
            ))}
          </tr>
          <tr>
            <th>Action</th>
            {products.map((p) => (
              <td key={p.slug}>
                <div className="row-actions">
                  <button
                    type="button"
                    className="button button-gold"
                    disabled={!p.available}
                    onClick={() => {
                      addToBag(p.slug, 1);
                      setCartOpen(true);
                    }}
                  >
                    Add to bag <ArrowRight size={14} />
                  </button>
                  <Link href={`/product/${p.slug}`} className="product-detail-link">
                    Details
                  </Link>
                </div>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
