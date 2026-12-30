import CompareClient from '@/components/zc/compare-client';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { getServerCatalog } from '@/lib/server-data';
import { buildSeoMetadata } from '@/lib/seo';

export const revalidate = 60;
export const metadata = buildSeoMetadata({
  title: 'Product Comparison',
  description: 'Compare ZEROCAFF 250g pouch and 100g jar side by side — weight, price per 100g, ingredients, availability, and SKUs.',
  path: '/compare',
});

export default async function ComparePage() {
  const products = await getServerCatalog();
  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="zc-page-hero section-pad-tight">
        <p className="eyebrow"><span />SIDE BY SIDE</p>
        <h1>Compare <em>formats.</em></h1>
        <p className="zc-page-intro">
          Find the exact ZEROCAFF size that fits your kitchen counter, travel bag, or gifting plans.
        </p>
      </section>
      <section className="section-pad-tight">
        <CompareClient products={products} />
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
