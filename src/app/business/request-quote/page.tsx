import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Request a Quote',
  description:
    'Request a custom commercial quotation (RFQ) for ZEROCAFF wholesale cartons, distributor orders, private label runs, or export freight.',
  path: '/business/request-quote',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Business', path: '/business' },
  { name: 'Request a Quote', path: '/business/request-quote' },
];

export default function RequestQuotePage() {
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
            CUSTOM QUOTATION
          </p>
          <h1>
            Request a tailored <em>commercial quote.</em>
          </h1>
          <p className="zc-page-intro">
            Submit your quantities, destination country, currency preference, and target dispatch window. Our commercial desk replies within 1–2 business days with formal pricing and freight estimates.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <div style={{ maxWidth: 820 }}>
          <BusinessEnquiryForm
            enquiryType="quote"
            heading="RFQ Details"
            subheading="Fields marked with * are required so we can calculate accurate landed pricing and documentation."
            submitLabel="Request Quotation"
          />
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
