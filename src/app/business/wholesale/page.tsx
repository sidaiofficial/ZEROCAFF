import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Wholesale Supply',
  description:
    'Order ZEROCAFF caffeine-free coffee in wholesale quantities for retail stores, cafés, hotels, offices, and specialty grocers.',
  path: '/business/wholesale',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Business', path: '/business' },
  { name: 'Wholesale', path: '/business/wholesale' },
];

export default function WholesalePage() {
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
            WHOLESALE PROGRAMME
          </p>
          <h1>
            Case supply for retail, hospitality &amp; <em>wellness spaces.</em>
          </h1>
          <p className="zc-page-intro">
            Stock ZEROCAFF 250g resealable pouches and 100g glass jars with consistent batch dispatch, clear allergen labelling, and responsive trade support for domestic and international buyers.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <div className="zc-editorial-grid" style={{ marginBottom: 34 }}>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">01</span>
              <span className="zc-editorial-tag">FORMATS</span>
            </div>
            <h3>Retail-Ready SKUs</h3>
            <p>Available in 250g barrier pouches and 100g glass jars designed for shelf visibility and freshness retention.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">02</span>
              <span className="zc-editorial-tag">CHANNELS</span>
            </div>
            <h3>Cafés, Hotels &amp; Grocers</h3>
            <p>Suitable for boutique hotels, evening-friendly cafés, gourmet supermarkets, corporate pantries, and pharmacies.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">03</span>
              <span className="zc-editorial-tag">PRICING</span>
            </div>
            <h3>Volume-Based Terms</h3>
            <p>Commercial unit pricing, lead times, and freight options are quoted per destination and order volume.</p>
          </article>
        </div>

        <div style={{ maxWidth: 820 }}>
          <BusinessEnquiryForm
            enquiryType="wholesale"
            heading="Wholesale Enquiry"
            subheading="Share your store profile, target volume, and delivery city so our trade team can send current case sheets."
            submitLabel="Request Wholesale Terms"
          />
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
