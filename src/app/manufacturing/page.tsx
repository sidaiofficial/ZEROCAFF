import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Manufacturing',
  description: 'How ZEROCAFF is blended, sealed, batch-coded, and prepared for domestic India and global export dispatch.',
  path: '/manufacturing',
});

export default function ManufacturingPage() {
  return (
    <EditorialPage
      eyebrow="MANUFACTURING"
      titleLead="Built for freshness"
      titleGold="& consistency."
      intro="From roasting and extraction to protective sealing and export-ready outer cartons, every ZEROCAFF production step focuses on consistent taste and shelf stability."
      breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Manufacturing', path: '/manufacturing' }]}
      image={{ src: '/images/zerocaff-pouch-front-back.webp', alt: 'ZEROCAFF packaging front and back detail', caption: 'MOISTURE-PROTECTIVE SEAL' }}
      cards={[
        { title: 'Controlled Blending', body: 'Dry ingredients are proportioned consistently so every spoonful dissolves cleanly in both hot and cold preparations.' },
        { title: 'Barrier Packaging', body: '250 g pouches use resealable stand-up zippers while 100 g jars feature tight-fitting lids to protect aroma against humidity.' },
        { title: 'Batch Traceability', body: 'Production lots carry manufacturing, expiry, and batch identifiers to support inventory tracking and post-dispatch support.' },
        { title: 'Export-Ready Packing', body: 'Orders moving across international zones are cushioned and packed with HS code 21013000 documentation for smooth clearance.' },
      ]}
      callout={{
        eyebrow: 'PRIVATE LABEL & CO-PACKING',
        title: 'Exploring custom volume manufacturing?',
        body: 'Speak with our commercial desk about MOQs, packaging options, and international freight terms.',
        ctaLabel: 'Private Label',
        ctaHref: '/business/private-label',
        secondaryLabel: 'Export & Import',
        secondaryHref: '/business/export',
      }}
    />
  );
}
