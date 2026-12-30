import ShopCatalogClient from '@/components/zc/shop-catalog-client';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { getServerCatalog } from '@/lib/server-data';
import { buildSeoMetadata } from '@/lib/seo';

export const revalidate = 60;
export const metadata = buildSeoMetadata({
  title: 'Best Sellers',
  description: 'Shop ZEROCAFF’s core signature formats — the 250g resealable pouch and the compact 100g everyday jar.',
  path: '/shop/best-sellers',
});

export default async function BestSellersPage() {
  const products = await getServerCatalog();
  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="zc-page-hero section-pad-tight">
        <p className="eyebrow"><span />SIGNATURE PICKS</p>
        <h1>Signature <em>best sellers.</em></h1>
        <p className="zc-page-intro">
          Our core caffeine-free formats ordered most frequently for home kitchens, desk mornings, and gifting.
        </p>
      </section>
      <section className="section-pad-tight">
        <ShopCatalogClient initialProducts={products} />
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
