import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Quality Assurance',
  description:
    'Discover how ZEROCAFF maintains batch consistency, seal integrity, shelf-life traceability, allergen clarity, and food-safety discipline across domestic and export orders.',
  path: '/quality',
});

export default function QualityAssurancePage() {
  return (
    <EditorialPage
      eyebrow="QUALITY ASSURANCE"
      titleLead="Consistency built into"
      titleGold="every sealed batch."
      intro="From raw-material inspection through aroma-lock packing and dispatch verification, ZEROCAFF focuses on repeatable cup quality, transparent allergen disclosure, and batch-level traceability for customers in India and abroad."
      breadcrumbs={[
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
        { name: 'Quality Assurance', path: '/quality' },
      ]}
      image={{
        src: '/images/zerocaff-jar-front.webp',
        alt: 'ZEROCAFF 100g Glass Jar inspected for seal integrity',
        caption: 'SEALED FOR FRESHNESS · BATCH TRACKED',
      }}
      highlights={[
        { label: 'Caffeine Content', value: '0%' },
        { label: 'Batch Records', value: 'Per Lot' },
        { label: 'Dispatch Origin', value: 'India' },
        { label: 'Pack Formats', value: '2 SKUs' },
      ]}
      sectionHeading="Quality checkpoints"
      cards={[
        {
          title: 'Incoming Ingredient Checks',
          tag: 'SOURCING',
          body: 'Roasted chicory extract and dairy-based inputs are verified against product specifications, moisture limits, and supplier declarations prior to blending.',
        },
        {
          title: 'Sensory & Solubility Review',
          tag: 'CUP PROFILE',
          body: 'Each production lot is evaluated for aroma, colour, smooth dissolution in hot water or milk, and balanced roasted finish without harsh bitterness.',
        },
        {
          title: 'Moisture & Seal Integrity',
          tag: 'PACKAGING',
          body: 'Barrier-lined 250g resealable pouches and sealed 100g glass jars protect the blend from humidity during domestic transit and long-haul international shipping.',
        },
        {
          title: 'Allergen & Label Verification',
          tag: 'TRANSPARENCY',
          body: 'Every pack explicitly states that the blend contains milk protein alongside net weight, batch code, manufacturing date, and storage instructions.',
        },
        {
          title: 'Storage & Shelf-Life Control',
          tag: 'WAREHOUSE',
          body: 'Inventory is rotated FIFO (first-in, first-out) in dry storage conditions before packing so parcels arrive fresh.',
        },
        {
          title: 'Documentation on Request',
          tag: 'COMPLIANCE',
          body: 'Importers and corporate buyers can request current batch specifications, HS 21013000 tariff details, and export dossiers through our certifications page.',
          href: '/certifications',
          linkLabel: 'View certifications',
        },
      ]}
      callout={{
        eyebrow: 'QUALITY & EXPORT',
        title: 'Need batch specifications or commercial samples?',
        body: 'Contact our quality and export desk for lot documentation, retail case specs, or distributor requirements.',
        ctaLabel: 'Request Specifications',
        ctaHref: '/contact?subject=Quality%20Specifications',
        secondaryLabel: 'Our Manufacturing',
        secondaryHref: '/manufacturing',
      }}
    />
  );
}
