import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'B2B & Trade Overview',
  description:
    'Explore ZEROCAFF wholesale supply, regional distribution, private label formulation, export logistics, and trade quotation workflows.',
  path: '/business',
});

export default function BusinessOverviewPage() {
  return (
    <EditorialPage
      eyebrow="ZEROCAFF FOR BUSINESS"
      titleLead="Trade partnerships built for"
      titleGold="global scale."
      intro="Whether you operate a specialty retail chain, hospitality group, regional import desk, or wellness brand, ZEROCAFF supports structured B2B supply directly from India across 195 countries."
      breadcrumbs={[
        { name: 'Home', path: '/' },
        { name: 'Business', path: '/business' },
      ]}
      image={{
        src: '/images/zerocaff-pouch-front.webp',
        alt: 'ZEROCAFF 250g Coffee Pouch for wholesale and export supply',
        caption: 'EXPORT READY · HS 21013000',
      }}
      highlights={[
        { label: 'Shipping Markets', value: '195' },
        { label: 'Trade Currencies', value: '143' },
        { label: 'HS Classification', value: '21013000' },
        { label: 'Origin', value: 'India' },
      ]}
      sectionHeading="Commercial programmes"
      cards={[
        {
          title: 'Wholesale Supply',
          tag: 'RETAIL & HORECA',
          body: 'Case-level supply of our 250g Pouches and 100g Glass Jars for cafés, hotels, offices, and specialty grocers.',
          href: '/business/wholesale',
          linkLabel: 'Explore wholesale',
        },
        {
          title: 'Become a Distributor',
          tag: 'REGIONAL',
          body: 'Partner as an authorized importer or regional distributor with structured market rollout and compliance support.',
          href: '/business/distributor',
          linkLabel: 'Apply as distributor',
        },
        {
          title: 'Strategic Partnerships',
          tag: 'CO-MARKETING',
          body: 'Collaborate with ZEROCAFF on wellness programmes, corporate gifting, travel retail, and curated subscriptions.',
          href: '/business/partner',
          linkLabel: 'Partner with us',
        },
        {
          title: 'Private Label',
          tag: 'OEM / ODM',
          body: 'Explore custom packaging formats, label localization, and caffeine-free blend projects for your own brand.',
          href: '/business/private-label',
          linkLabel: 'Private label details',
        },
        {
          title: 'Export & Import',
          tag: 'GLOBAL LOGISTICS',
          body: 'Documentation-ready international shipments from India under DAP, CIF, or FOB Incoterms with HS 21013000.',
          href: '/business/export',
          linkLabel: 'View export specs',
        },
        {
          title: 'Request a Quote',
          tag: 'CUSTOM RFQ',
          body: 'Submit volume targets, destination port or country, and packaging needs to receive a tailored commercial quotation.',
          href: '/business/request-quote',
          linkLabel: 'Request quotation',
        },
      ]}
      callout={{
        eyebrow: 'TRADE PORTAL',
        title: 'Already working with ZEROCAFF?',
        body: 'Sign in to your business account to review submitted enquiries, distributor applications, and quote requests.',
        ctaLabel: 'Business Sign In',
        ctaHref: '/business/login',
        secondaryLabel: 'Register Business Account',
        secondaryHref: '/business/register',
      }}
    />
  );
}
