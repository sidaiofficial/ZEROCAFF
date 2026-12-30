import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import ShippingEstimatorClient from '@/components/zc/shipping-estimator-client';
import { getServerShippingZones } from '@/lib/server-data';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'International Shipping & Delivery',
  description:
    'Estimate ZEROCAFF shipping fees, delivery timelines, free-shipping thresholds, and DAP customs notes across India and 195 sovereign countries.',
  path: '/shipping',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'International Shipping', path: '/shipping' },
];

export default async function ShippingPage() {
  const zones = await getServerShippingZones();
  const totalCountries = zones.reduce((sum, z) => sum + z.countries.length, 0);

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
            DOMESTIC &amp; WORLDWIDE LOGISTICS
          </p>
          <h1>
            International shipping across <em>{totalCountries} countries.</em>
          </h1>
          <p className="zc-page-intro">
            Orders are dispatched from India within 1–2 business days. Domestic orders of ₹1,999+ ship free across India. International orders ship across {zones.length} regional zones with transparent weight-based estimates and Delivered At Place (DAP) customs clarity.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <ShippingEstimatorClient zones={zones} />

        <div id="countries" className="zc-editorial-grid" style={{ scrollMarginTop: 96, marginBottom: 34 }}>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">01</span>
              <span className="zc-editorial-tag">INDIA</span>
            </div>
            <h3>Free Shipping ₹1,999+</h3>
            <p>All domestic orders above ₹1,999 ship free across India (₹99 below). Cash on Delivery is available on eligible domestic pin codes.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">02</span>
              <span className="zc-editorial-tag">CUSTOMS</span>
            </div>
            <h3>DAP Export Basis</h3>
            <p>Exports from India are zero-rated under HS 21013000. Any local import duties, customs clearance fees, or VAT are settled with the carrier on delivery.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">03</span>
              <span className="zc-editorial-tag">TRACKING</span>
            </div>
            <h3>Parcel Tracking &amp; Support</h3>
            <p>Tracking references are emailed on dispatch and listed inside your account order history. Report damaged parcels within 48 hours of delivery.</p>
            <Link href="/refunds" className="zc-card-link">Returns &amp; Refunds Policy →</Link>
          </article>
        </div>

        <div className="zc-cta-banner">
          <div>
            <p className="eyebrow" style={{ marginBottom: 10 }}>
              <span />
              COUNTRY DETAILS
            </p>
            <h2>Need currency, tariff, or distributor details for a specific country?</h2>
            <p>Browse our complete 195-country directory or explore bulk export freight options.</p>
          </div>
          <div className="zc-cta-banner-actions">
            <Link href="/countries" className="button button-gold">
              Browse 195 Countries
            </Link>
            <Link href="/business/export" className="button button-outline">
              Export Desk
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
