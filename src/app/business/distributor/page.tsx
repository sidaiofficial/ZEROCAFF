import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Become a Distributor',
  description:
    'Apply to distribute ZEROCAFF caffeine-free coffee in your country or region across Africa, Asia, Europe, the Americas, or Oceania.',
  path: '/business/distributor',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Business', path: '/business' },
  { name: 'Distributor', path: '/business/distributor' },
];

export default function DistributorPage() {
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
            DISTRIBUTION NETWORK
          </p>
          <h1>
            Become an authorized <em>ZEROCAFF distributor.</em>
          </h1>
          <p className="zc-page-intro">
            We review importer and distributor applications country by country to align regulatory compliance, customs documentation, local retail reach, and sustained brand positioning.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <div className="zc-editorial-grid" style={{ marginBottom: 34 }}>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">01</span>
              <span className="zc-editorial-tag">EVALUATION</span>
            </div>
            <h3>Market Fit &amp; Coverage</h3>
            <p>We prioritize partners with established grocery, pharmacy, hospitality, or specialty food import channels.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">02</span>
              <span className="zc-editorial-tag">COMPLIANCE</span>
            </div>
            <h3>Documentation Alignment</h3>
            <p>Commercial invoices, HS 21013000 classification, ingredient specs, and certificates of origin are provided per market.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">03</span>
              <span className="zc-editorial-tag">ROLLOUT</span>
            </div>
            <h3>Structured Onboarding</h3>
            <p>Approved distributors receive product launch assets, packaging localization guidance, and dedicated export support.</p>
          </article>
        </div>

        <div style={{ maxWidth: 820 }}>
          <BusinessEnquiryForm
            enquiryType="distributor"
            heading="Distributor Application"
            subheading="Tell us about your territory, import credentials, and existing retail or HoReCa distribution channels."
            submitLabel="Submit Application"
          />
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
