import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import { WORLD_REGIONS } from '@/lib/admin/countries-195';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Regional Partners',
  description:
    'Explore ZEROCAFF regional partnership opportunities across Africa, Asia, Europe, North America & Caribbean, South America, and Oceania.',
  path: '/global/partners',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Global', path: '/global' },
  { name: 'Regional Partners', path: '/global/partners' },
];

export default function RegionalPartnersPage() {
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
            GLOBAL NETWORK
          </p>
          <h1>
            Regional partners across <em>six continents.</em>
          </h1>
          <p className="zc-page-intro">
            We are actively reviewing qualified importers, multi-market distributors, and specialty beverage partners across all six regions. No partner logos or territories are pre-claimed — every regional partnership is confirmed individually after compliance approval.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <div className="zc-editorial-grid" style={{ marginBottom: 40 }}>
          {WORLD_REGIONS.map((region, idx) => (
            <article key={region.name} className="zc-editorial-card">
              <div className="zc-editorial-card-top">
                <span className="zc-editorial-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="zc-editorial-tag">ACCEPTING ENQUIRIES</span>
              </div>
              <h3>{region.name}</h3>
              <p>
                {region.count} sovereign markets covered under regional import review. Submit distribution capabilities, target countries, and warehouse reach.
              </p>
              <Link
                href={`/countries?region=${encodeURIComponent(region.name)}`}
                className="zc-card-link"
              >
                View {region.count} markets →
              </Link>
            </article>
          ))}
        </div>

        <div style={{ maxWidth: 820 }}>
          <BusinessEnquiryForm
            enquiryType="regional_partner"
            heading="Regional Partner Application"
            subheading="Tell us which region or countries your organization serves and your current specialty food or beverage distribution footprint."
            submitLabel="Apply as Regional Partner"
          />
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
