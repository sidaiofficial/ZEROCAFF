import ShopCatalogClient from '@/components/zc/shop-catalog-client';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { getServerCatalog } from '@/lib/server-data';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const revalidate = 60;
export const metadata = buildSeoMetadata({
  title: 'Shop All',
  description: 'Shop ZEROCAFF caffeine-free coffee formats — 250g signature pouch and 100g everyday jar with live multi-currency pricing and worldwide delivery.',
  path: '/shop',
});

export default async function ShopAllPage() {
  const products = await getServerCatalog();
  return (
    <main className="zc-page-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Shop All', path: '/shop' }])),
        }}
      />
      <SiteHeader />
      <section className="zc-page-hero section-pad-tight">
        <p className="eyebrow"><span />ZEROCAFF COLLECTION</p>
        <h1>Shop <em>all coffee.</em></h1>
        <p className="zc-page-intro">
          Smooth, full-bodied caffeine-free coffee crafted for hot or iced café pours. Free domestic shipping across India on orders ₹1,999+ and tracked delivery to 195 countries.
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
