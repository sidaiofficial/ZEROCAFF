import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Become a Partner',
  description:
    'Partner with ZEROCAFF for corporate gifting, hospitality amenities, wellness retreats, retail collaborations, and co-branded experiences.',
  path: '/business/partner',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Business', path: '/business' },
  { name: 'Partner', path: '/business/partner' },
];

export default function PartnerPage() {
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
            STRATEGIC PARTNERSHIPS
          </p>
          <h1>
            Build caffeine-free rituals <em>together.</em>
          </h1>
          <p className="zc-page-intro">
            We collaborate with hospitality brands, wellness studios, corporate gifting curators, airlines, and specialty media teams seeking a considered caffeine-free coffee alternative.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <div className="zc-editorial-grid" style={{ marginBottom: 34 }}>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">01</span>
              <span className="zc-editorial-tag">HOSPITALITY</span>
            </div>
            <h3>Boutique Stays &amp; Lounges</h3>
            <p>Offer guests a rich evening cup in suites, spas, and executive lounges without affecting sleep routines.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">02</span>
              <span className="zc-editorial-tag">GIFTING</span>
            </div>
            <h3>Corporate &amp; Seasonal Packs</h3>
            <p>Pair ZEROCAFF jars and pouches in curated gift boxes for client appreciation and wellness events.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">03</span>
              <span className="zc-editorial-tag">COLLAB</span>
            </div>
            <h3>Creator &amp; Wellness Channels</h3>
            <p>Work with our team on nutritionist, yoga studio, and lifestyle collaborations tailored to your audience.</p>
          </article>
        </div>

        <div style={{ maxWidth: 820 }}>
          <BusinessEnquiryForm
            enquiryType="partner"
            heading="Partnership Proposal"
            subheading="Introduce your brand, audience, and collaboration concept — our partnerships desk responds directly."
            submitLabel="Send Partnership Proposal"
          />
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
