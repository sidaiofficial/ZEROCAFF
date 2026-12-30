import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Export & Import',
  description:
    'International export specifications for ZEROCAFF caffeine-free coffee from India: HS 21013000, Incoterms (DAP/FOB/CIF), and compliance documentation.',
  path: '/business/export',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Business', path: '/business' },
  { name: 'Export & Import', path: '/business/export' },
];

export default function ExportPage() {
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
            EXPORT &amp; IMPORT DESK
          </p>
          <h1>
            Export-ready supply from <em>India worldwide.</em>
          </h1>
          <p className="zc-page-intro">
            Direct export fulfilment designed for customs clarity across 195 sovereign destinations, supporting air courier, consolidated LCL, and palletized sea freight shipments.
          </p>
          <dl className="zc-highlights-row">
            <div>
              <dt>HS Code</dt>
              <dd>21013000</dd>
            </div>
            <div>
              <dt>Country of Origin</dt>
              <dd>India</dd>
            </div>
            <div>
              <dt>Incoterms</dt>
              <dd>DAP · FOB · CIF</dd>
            </div>
            <div>
              <dt>Coverage</dt>
              <dd>195 Countries</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section-pad-tight">
        <div className="zc-editorial-grid" style={{ marginBottom: 34 }}>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">01</span>
              <span className="zc-editorial-tag">DOCUMENTS</span>
            </div>
            <h3>Standard Export Dossier</h3>
            <p>Commercial invoice, packing list, HS 21013000 tariff schedule, Certificate of Origin, and allergen declarations supplied per order.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">02</span>
              <span className="zc-editorial-tag">FREIGHT</span>
            </div>
            <h3>Air &amp; Sea Freight Modes</h3>
            <p>Zero-rated export dispatch from India. Express courier for sample and retail cartons; freight forwarding for bulk pallets.</p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">03</span>
              <span className="zc-editorial-tag">CUSTOMS</span>
            </div>
            <h3>Destination Requirements</h3>
            <p>Review country-specific import details in our <Link href="/countries" className="gold-inline-link">195-Country Directory</Link> before confirming commercial shipments.</p>
          </article>
        </div>

        <div style={{ maxWidth: 820 }}>
          <BusinessEnquiryForm
            enquiryType="export"
            heading="Export Enquiry"
            subheading="Include destination port or city, preferred Incoterms (DAP/FOB/CIF), and required compliance certificates."
            submitLabel="Submit Export Enquiry"
          />
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
