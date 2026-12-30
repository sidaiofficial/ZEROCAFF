import BundlesClient from '@/components/zc/bundles-client';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { getServerCatalog } from '@/lib/server-data';
import { buildSeoMetadata } from '@/lib/seo';

export const revalidate = 60;
export const metadata = buildSeoMetadata({
  title: 'Bundles',
  description: 'Curated ZEROCAFF caffeine-free multi-pack sets combining our 250g pouch and 100g jar for value and gifting.',
  path: '/collections/bundles',
});

export default async function BundlesPage() {
  const products = await getServerCatalog();
  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="zc-page-hero section-pad-tight">
        <p className="eyebrow"><span />CURATED MULTI-PACKS</p>
        <h1>ZEROCAFF <em>bundles.</em></h1>
        <p className="zc-page-intro">
          Multi-pack sets composed directly from our live 250 g pouch and 100 g jar inventory — calculated automatically in your chosen currency at checkout.
        </p>
      </section>
      <section className="section-pad-tight">
        <BundlesClient products={products} />
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
