import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import CountryDirectoryClient from '@/components/zc/country-directory-client';
import { WORLD_195_WITH_SLUGS } from '@/lib/country-slugs';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Country Directory (195 Countries)',
  description:
    'Browse all 195 sovereign countries supported by ZEROCAFF with national flags, ISO codes, official currencies, regional shipping zones, and distributor links.',
  path: '/countries',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Global', path: '/global' },
  { name: 'Country Directory', path: '/countries' },
];

export default async function CountryDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>;
}) {
  const params = await searchParams;
  const initialRegion = params.region || 'ALL';

  return (
    <main className="zc-page-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbs)) }}
      />
      <SiteHeader />

      <section className="zc-page-hero section-pad-tight">
        <nav className="zc-breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((b, i) => (
            <span key={b.path}>
              {i > 0 && <span aria-hidden="true"> / </span>}
              {i === breadcrumbs.length - 1 ? <span className="is-current">{b.name}</span> : <Link href={b.path}>{b.name}</Link>}
            </span>
          ))}
        </nav>
        <div className="zc-page-hero-single">
          <p className="eyebrow">
            <span />
            WORLDWIDE DIRECTORY
          </p>
          <h1>
            All <em>195 countries.</em>
          </h1>
          <p className="zc-page-intro">
            193 UN Member States plus the Holy See and the State of Palestine — organized across Africa (54), Asia (48), Europe (44), North America &amp; Caribbean (23), South America (12), and Oceania (14). Select any country to view local currency estimates, language defaults, shipping zones, and distributor options.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <CountryDirectoryClient
          countries={WORLD_195_WITH_SLUGS}
          initialRegion={initialRegion}
        />
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
