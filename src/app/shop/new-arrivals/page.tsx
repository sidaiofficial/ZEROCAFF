import ShopCatalogClient from '@/components/zc/shop-catalog-client';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { getServerCatalog } from '@/lib/server-data';
import { buildSeoMetadata } from '@/lib/seo';

export const revalidate = 60;
export const metadata = buildSeoMetadata({
  title: 'New Arrivals',
  description: 'Browse the latest ZEROCAFF caffeine-free coffee releases and fresh production formats.',
  path: '/shop/new-arrivals',
});

export default async function NewArrivalsPage() {
  const products = await getServerCatalog();
  const ordered = [...products].reverse();
  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="zc-page-hero section-pad-tight">
        <p className="eyebrow"><span />LATEST RELEASES</p>
        <h1>New <em>arrivals.</em></h1>
        <p className="zc-page-intro">
          Freshly released ZEROCAFF formats and upcoming packs added directly from our live catalog.
        </p>
      </section>
      <section className="section-pad-tight">
        <ShopCatalogClient initialProducts={ordered} />
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
