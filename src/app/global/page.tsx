import Link from 'next/link';
import WorldMap from '@/components/admin/world-map';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { WORLD_REGIONS } from '@/lib/admin/countries-195';
import { currencyOptions } from '@/lib/currency';
import { localeOptions } from '@/lib/i18n';
import { getServerShippingZones } from '@/lib/server-data';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';
import { formatDeliveryEstimate } from '@/lib/shipping';

export const metadata = buildSeoMetadata({
  title: 'Global Presence',
  description:
    'Explore ZEROCAFF worldwide reach: 195 sovereign countries across 6 regions, 7 international shipping zones, 143 official currencies, and 82 languages.',
  path: '/global',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Global Presence', path: '/global' },
];

const MAP_HUBS = [
  { code: 'IN', name: 'India (Origin Hub)', lon: 78.96, lat: 20.59 },
  { code: 'AE', name: 'Middle East (Dubai Hub)', lon: 55.27, lat: 25.2 },
  { code: 'GB', name: 'United Kingdom & Europe', lon: -0.12, lat: 51.5 },
  { code: 'US', name: 'North America', lon: -95.71, lat: 37.09 },
  { code: 'BR', name: 'South America', lon: -51.92, lat: -14.23 },
  { code: 'ZA', name: 'Africa', lon: 22.93, lat: -30.55 },
  { code: 'SG', name: 'Asia-Pacific & Oceania', lon: 103.82, lat: 1.35 },
];

export default async function GlobalPresencePage() {
  const zones = await getServerShippingZones();
  const flagshipLocales = localeOptions.filter((l) => l.fullTranslation).length;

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

        <div className="zc-page-hero-grid">
          <div>
            <p className="eyebrow">
              <span />
              WORLDWIDE PRESENCE
            </p>
            <h1>
              Crafted in India, built for <em>195 countries.</em>
            </h1>
            <p className="zc-page-intro">
              ZEROCAFF delivers a unified caffeine-free coffee storefront localized across 6 world regions, 7 non-overlapping shipping zones, {currencyOptions.length} official ISO 4217 currencies, and {localeOptions.length} languages ({flagshipLocales} fully translated storefront locales with RTL support).
            </p>
            <dl className="zc-highlights-row">
              <div>
                <dt>Countries</dt>
                <dd>195</dd>
              </div>
              <div>
                <dt>Shipping Zones</dt>
                <dd>{zones.length}</dd>
              </div>
              <div>
                <dt>Currencies</dt>
                <dd>{currencyOptions.length}</dd>
              </div>
              <div>
                <dt>Languages</dt>
                <dd>{localeOptions.length}</dd>
              </div>
            </dl>
          </div>
          <div className="panel-card" style={{ padding: 20 }}>
            <p className="eyebrow" style={{ marginBottom: 12 }}>
              <span />
              GLOBAL DISPATCH MAP
            </p>
            <WorldMap hotspots={MAP_HUBS} />
            <p className="muted-copy" style={{ fontSize: 11.5, marginTop: 10 }}>
              Dispatch origin: India. International parcels ship Delivered At Place (DAP) under HS 21013000.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad-tight">
        <h2 className="zc-section-h2">Six world regions</h2>
        <div className="zc-editorial-grid" style={{ marginBottom: 42 }}>
          {WORLD_REGIONS.map((region, idx) => (
            <article key={region.name} className="zc-editorial-card">
              <div className="zc-editorial-card-top">
                <span className="zc-editorial-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="zc-editorial-tag">{region.count} COUNTRIES</span>
              </div>
              <h3>{region.name}</h3>
              <p>
                Explore national flags, official currencies, local language defaults, shipping estimates, and distributor enquiries for all {region.count} countries in {region.name}.
              </p>
              <Link
                href={`/countries?region=${encodeURIComponent(region.name)}`}
                className="zc-card-link"
              >
                Browse {region.name} →
              </Link>
            </article>
          ))}
        </div>

        <h2 className="zc-section-h2">Regional shipping zones</h2>
        <div className="panel-card" style={{ overflowX: 'auto', marginBottom: 38 }}>
          <table className="zc-compare-table">
            <thead>
              <tr>
                <th>Zone</th>
                <th>Countries</th>
                <th>Delivery Estimate</th>
                <th>Incoterms &amp; Tax Note</th>
              </tr>
            </thead>
            <tbody>
              {zones.map((zone) => (
                <tr key={zone.code}>
                  <td style={{ color: '#f5f3ec', fontWeight: 600 }}>{zone.name}</td>
                  <td>{zone.countries.length}</td>
                  <td>{formatDeliveryEstimate(zone)}</td>
                  <td style={{ color: '#b1ada4' }}>{zone.duties_note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="zc-cta-banner">
          <div>
            <p className="eyebrow" style={{ marginBottom: 10 }}>
              <span />
              EXPLORE &amp; PARTNER
            </p>
            <h2>Browse every market or become a regional partner.</h2>
            <p>
              Open the complete 195-country directory with live FX pricing, or connect with our export team to represent ZEROCAFF in your territory.
            </p>
          </div>
          <div className="zc-cta-banner-actions">
            <Link href="/countries" className="button button-gold">
              Country Directory (195)
            </Link>
            <Link href="/shipping" className="button button-outline">
              Shipping Estimator
            </Link>
            <Link href="/global/partners" className="button button-outline">
              Regional Partners
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
