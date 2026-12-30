import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Certifications & Compliance',
  description: 'Official food compliance, export documentation, allergen labelling, and batch certificate request procedures for ZEROCAFF.',
  path: '/certifications',
});

export default function CertificationsPage() {
  return (
    <EditorialPage
      eyebrow="COMPLIANCE & DOCUMENTATION"
      titleLead="Export & food"
      titleGold="documentation."
      intro="To support retail buyers, importers, and customs authorities accurately, ZEROCAFF provides verified batch, ingredient, and export documentation directly upon official request — never generic placeholders."
      breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Certifications', path: '/certifications' }]}
      cards={[
        { tag: 'India & Export', title: 'Food Safety Documentation', body: 'Current statutory food-business registration and applicable licensing details are furnished directly on commercial invoices and B2B onboarding packets.' },
        { tag: 'Batch Request', title: 'Certificate of Analysis (COA)', body: 'Importers and wholesale buyers can request lot-specific specification sheets and caffeine-free verification reports referencing their batch number.' },
        { tag: 'HS 21013000', title: 'Customs & Origin Papers', body: 'International B2B shipments include commercial invoices, packing lists, HS code classification (21013000), and country-of-origin declarations (India).' },
        { tag: 'Transparency', title: 'Allergen & Ingredient Declarations', body: 'All packs clearly list chicory root extract, milk protein, vanillin, and flavourings with an explicit milk allergen warning for destination labelling review.' },
      ]}
      callout={{
        eyebrow: 'REQUEST OFFICIAL COPIES',
        title: 'Need documents for customs or onboarding?',
        body: 'Email our compliance desk with your destination country and intended order volume to receive current documentation.',
        ctaLabel: 'Request Documents',
        ctaHref: '/contact?subject=Compliance%20Documentation',
        secondaryLabel: 'Export & Import',
        secondaryHref: '/business/export',
      }}
    />
  );
}
