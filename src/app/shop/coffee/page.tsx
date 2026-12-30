import ShopCatalogClient from '@/components/zc/shop-catalog-client';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { getServerCatalog } from '@/lib/server-data';
import { buildSeoMetadata } from '@/lib/seo';

export const revalidate = 60;
export const metadata = buildSeoMetadata({
  title: 'Coffee Collection',
  description: 'Explore ZEROCAFF’s complete caffeine-free coffee collection — roasted chicory smoothness in pouch and glass jar formats.',
  path: '/shop/coffee',
});

export default async function CoffeeCollectionPage() {
  const products = await getServerCatalog();
  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="zc-page-hero section-pad-tight">
        <p className="eyebrow"><span />CAFFEINE-FREE COFFEE</p>
        <h1>The coffee <em>collection.</em></h1>
        <p className="zc-page-intro">
          Every format contains zero caffeine, blends smoothly into hot or chilled milk, and arrives sealed for aroma protection.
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
