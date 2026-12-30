'use client';

import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { StoreProduct } from '@/lib/catalog';
import { useStore } from '@/components/store-context';

type BundleDef = {
  id: string;
  title: string;
  badge: string;
  description: string;
  image: string;
  lines: Array<{ slug: string; qty: number }>;
};

const BUNDLES: BundleDef[] = [
  {
    id: 'starter-duo',
    title: 'Home & Desk Starter Duo',
    badge: 'POPULAR SET',
    description: 'One 250 g signature zipper pouch for your kitchen plus one compact 100 g jar for your desk or travel bag.',
    image: '/images/zerocaff-pouch-front-back.webp',
    lines: [
      { slug: 'zerocaff-pouch-250g', qty: 1 },
      { slug: 'zerocaff-jar-100g', qty: 1 },
    ],
  },
  {
    id: 'twin-pouch',
    title: 'Pouch Twin Pack (500 g)',
    badge: 'VALUE QUANTITY',
    description: 'Two resealable 250 g pouches — qualifies immediately for free domestic India shipping and lowers shipping per gram internationally.',
    image: '/images/zerocaff-pouch-front.webp',
    lines: [{ slug: 'zerocaff-pouch-250g', qty: 2 }],
  },
  {
    id: 'gift-trio',
    title: 'Everyday Jar Trio (300 g)',
    badge: 'GIFT READY',
    description: 'Three airtight 100 g jars ideal for gifting caffeine-free coffee lovers or keeping one at home, office, and studio.',
    image: '/images/zerocaff-jar-100g.webp',
    lines: [{ slug: 'zerocaff-jar-100g', qty: 3 }],
  },
];

export default function BundlesClient({ products }: { products: StoreProduct[] }) {
  const { formatMoney, addToBag, setCartOpen } = useStore();

  return (
    <div className="zc-editorial-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      {BUNDLES.map((bundle) => {
        const resolved = bundle.lines.map((l) => ({
          ...l,
          product: products.find((p) => p.slug === l.slug),
        }));
        const available = resolved.every((r) => r.product && r.product.available);
        const totalInrPaise = resolved.reduce(
          (sum, r) => sum + (r.product ? r.product.priceInrPaise * r.qty : 0),
          0,
        );

        return (
          <article key={bundle.id} className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="product-image-wrap" style={{ height: 320 }}>
              <Image src={bundle.image} alt={bundle.title} fill sizes="(max-width: 700px) 92vw, 33vw" className="product-image" />
              <span className="product-badge">{bundle.badge}</span>
            </div>
            <div className="product-details" style={{ flex: 1, flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', gap: 12 }}>
                <h3 style={{ fontSize: 16, fontFamily: 'var(--serif)', fontWeight: 400 }}>{bundle.title}</h3>
                <strong style={{ color: 'var(--gold)', fontFamily: 'var(--serif)', fontSize: 20, whiteSpace: 'nowrap' }}>
                  {formatMoney(totalInrPaise / 100)}
                </strong>
              </div>
              <p style={{ lineHeight: 1.7 }}>{bundle.description}</p>
              <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: 'var(--text-soft)', fontSize: 12, lineHeight: 1.7 }}>
                {resolved.map((r) => (
                  <li key={r.slug}>
                    {r.qty} × {r.product?.name ?? r.slug} ({r.product?.netWeight})
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              className="button button-gold"
              style={{ width: '100%', justifyContent: 'space-between' }}
              disabled={!available}
              onClick={() => {
                for (const r of resolved) {
                  if (r.product) addToBag(r.product.slug, r.qty);
                }
                setCartOpen(true);
              }}
            >
              {available ? 'Add Bundle to Bag' : 'Out of Stock'}
              <ArrowRight size={15} />
            </button>
          </article>
        );
      })}
    </div>
  );
}
