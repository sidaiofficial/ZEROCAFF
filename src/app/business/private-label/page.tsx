import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Private Label',
  description:
    'Inquire about ZEROCAFF private label, custom packaging formats, localized artwork, and bulk caffeine-free coffee manufacturing from India.',
  path: '/business/private-label',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Business', path: '/business' },
  { name: 'Private Label', path: '/business/private-label' },
];

export default function PrivateLabelPage() {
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
            OEM &amp; PRIVATE LABEL
          </p>
          <h1>
            Your brand identity, our <em>caffeine-free craft.</em>
          </h1>
          <p className="zc-page-intro">
            Launch a caffeine-free beverage line under your own label with support for pouch or jar packaging, multilingual compliance panels, and scalable production runs from India.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <div className="zc-editorial-grid" style={{ marginBottom: 34 }}>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">01</span>
              <span className="zc-editorial-tag">PACKAGING</span>
            </div>
            <h3>Flexible Retail Formats</h3>
            <p>Options include barrier pouches, glass jars, and bulk food-service bags tailored to your target shelf price.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">02</span>
              <span className="zc-editorial-tag">LABELS</span>
            </div>
            <h3>Multilingual Compliance</h3>
            <p>Ingredient decks, allergen callouts, and nutrition tables structured for destination market labeling requirements.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">03</span>
              <span className="zc-editorial-tag">SAMPLING</span>
            </div>
            <h3>Brief to Production</h3>
            <p>Minimum order quantities, sample timelines, and unit economics are confirmed after reviewing your project scope.</p>
          </article>
        </div>

        <div style={{ maxWidth: 820 }}>
          <BusinessEnquiryForm
            enquiryType="private_label"
            heading="Private Label Brief"
            subheading="Describe your preferred pack size, destination countries, and estimated launch volume."
            defaultProductInterest="Private Label — Custom Pouch / Jar"
            submitLabel="Submit Private Label Brief"
          />
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
