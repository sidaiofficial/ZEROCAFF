import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import CountryDetailPricing from '@/components/zc/country-detail-pricing';
import { getCountryBySlug, WORLD_195_WITH_SLUGS } from '@/lib/country-slugs';
import { getServerCatalog, getServerExchangeRates, getServerShippingZones } from '@/lib/server-data';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';
import { findShippingZone, formatDeliveryEstimate, getCountryMeta } from '@/lib/shipping';

export async function generateStaticParams() {
  return WORLD_195_WITH_SLUGS.map((c) => ({ 'country-slug': c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ 'country-slug': string }>;
}): Promise<Metadata> {
  const { 'country-slug': slug } = await params;
  const country = getCountryBySlug(slug);
  if (!country) {
    return buildSeoMetadata({
      title: 'Country Not Found',
      description: 'Requested country page could not be found.',
      path: `/countries/${slug}`,
      noindex: true,
    });
  }

  return buildSeoMetadata({
    title: `ZEROCAFF in ${country.name} (${country.currencyCode})`,
    description: `Explore ZEROCAFF caffeine-free coffee in ${country.name} (${country.code}). View ${country.currencyCode} pricing, international shipping zone estimates, HS 21013000 import details, and distributor applications.`,
    path: `/countries/${country.slug}`,
  });
}

export default async function CountryDetailPage({
  params,
}: {
  params: Promise<{ 'country-slug': string }>;
}) {
  const { 'country-slug': slug } = await params;
  const country = getCountryBySlug(slug);
  if (!country) notFound();

  const [catalog, rates, zones] = await Promise.all([
    getServerCatalog(),
    getServerExchangeRates(),
    getServerShippingZones(),
  ]);

  const zone = findShippingZone(country.code, zones);
  const meta = getCountryMeta(country.code);
  const defaultLanguage = meta?.defaultLanguage || country.defaultLanguage || 'en';

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Global', path: '/global' },
    { name: 'Countries', path: '/countries' },
    { name: country.name, path: `/countries/${country.slug}` },
  ];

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

        <div className="zc-page-hero-single" style={{ maxWidth: 900 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', marginBottom: 16 }}>
            <Image
              src={country.flagUrl}
              alt={`${country.name} national flag`}
              width={64}
              height={44}
              unoptimized
              style={{ borderRadius: 4, border: '1px solid rgba(201,168,73,.35)', objectFit: 'cover' }}
            />
            <p className="eyebrow" style={{ margin: 0 }}>
              <span />
              {country.region.toUpperCase()} · {country.code} / {country.iso3}
            </p>
          </div>
          <h1>
            ZEROCAFF in <em>{country.name}.</em>
          </h1>
          <p className="zc-page-intro">
            View localized {country.currencyName} ({country.currencyCode}) price estimates, regional dispatch timelines from India, customs classification details, and distributor partnership enquiries for {country.name}.
          </p>
          <dl className="zc-highlights-row">
            <div>
              <dt>Official Currency</dt>
              <dd>{country.currencyCode} ({country.currencySymbol})</dd>
            </div>
            <div>
              <dt>Delivery ETA</dt>
              <dd style={{ fontSize: 18 }}>{zone ? formatDeliveryEstimate(zone) : 'Quote'}</dd>
            </div>
            <div>
              <dt>HS Code</dt>
              <dd>{country.hsCodeDefault || '21013000'}</dd>
            </div>
            <div>
              <dt>Tax Basis</dt>
              <dd>{country.taxName || 'DAP'}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section-pad-tight">
        <CountryDetailPricing
          countryCode={country.code}
          countryName={country.name}
          officialCurrencyCode={country.currencyCode}
          defaultLanguage={defaultLanguage}
          products={catalog}
          rates={rates}
          zone={zone}
        />

        <div className="zc-editorial-grid" style={{ marginBottom: 38 }}>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">01</span>
              <span className="zc-editorial-tag">CUSTOMS</span>
            </div>
            <h3>Import Duties &amp; Incoterms</h3>
            <p>
              {zone?.duties_note ||
                country.importDutyNote ||
                'Zero-rated export from India. Local import duties, customs fees, or VAT may apply upon delivery (DAP).'}
            </p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">02</span>
              <span className="zc-editorial-tag">TARIFF</span>
            </div>
            <h3>Product Classification</h3>
            <p>
              Standard export tariff: HS {country.hsCodeDefault || '21013000'}. Country of origin: India. Contains milk protein — verify local food labeling compliance before commercial import.
            </p>
          </article>
          <article className="zc-editorial-card">
            <div className="zc-editorial-card-top">
              <span className="zc-editorial-num">03</span>
              <span className="zc-editorial-tag">LANGUAGE</span>
            </div>
            <h3>Localization Support</h3>
            <p>
              Default storefront language mapping: <strong>{defaultLanguage.toUpperCase()}</strong>. Customers can switch among 82 national languages and 143 currencies anytime.
            </p>
          </article>
        </div>

        <div style={{ maxWidth: 820 }}>
          <BusinessEnquiryForm
            enquiryType="distributor"
            defaultCountryCode={country.code}
            heading={`Distributor & B2B Enquiry — ${country.name}`}
            subheading={`Interested in importing, distributing, or retailing ZEROCAFF in ${country.name}? Submit your company profile below.`}
            submitLabel={`Apply for ${country.name}`}
          />
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
