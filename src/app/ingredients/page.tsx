import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Our Ingredients',
  description: 'Full ingredient transparency for ZEROCAFF caffeine-free coffee: chicory root extract, milk protein, vanillin, and flavourings. Contains milk.',
  path: '/ingredients',
});

export default function IngredientsPage() {
  return (
    <EditorialPage
      eyebrow="TRANSPARENCY"
      titleLead="Every ingredient,"
      titleGold="openly listed."
      intro="No proprietary mystery blends or hidden caffeine additives. Every ZEROCAFF 250 g pouch and 100 g jar clearly declares what goes into your cup — including allergen guidance."
      breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Our Ingredients', path: '/ingredients' }]}
      highlights={[
        { label: 'Caffeine', value: '0 mg' },
        { label: 'Allergen', value: 'Contains Milk' },
        { label: 'HS Code', value: '21013000' },
      ]}
      sectionHeading="Core formulation"
      cards={[
        { tag: 'Base', title: 'Chicory Root Extract', body: 'Roasted chicory root lends the deep colour, toasted body, and comforting aroma coffee drinkers love — naturally free of caffeine.' },
        { tag: 'Allergen: Milk', title: 'Milk Protein', body: 'Adds smooth creaminess and rounds out roasted notes for balanced hot cappuccinos and chilled iced lattes. Contains milk.' },
        { tag: 'Aroma', title: 'Vanillin', body: 'Delivers a subtle, balanced sweetness on the finish that softens bitterness without overpowering café recipes.' },
        { tag: 'Finish', title: 'Flavourings', body: 'Carefully balanced aromatic notes crafted so ZEROCAFF pairs seamlessly with milk, cocoa, caramel syrup, or ice.' },
      ]}
      callout={{
        eyebrow: 'ALLERGEN & DIETARY NOTE',
        title: 'Have ingredient or export spec questions?',
        body: 'Request full specification sheets or batch allergen documentation directly from our team.',
        ctaLabel: 'Contact Us',
        ctaHref: '/contact?subject=Ingredients%20Specification',
        secondaryLabel: 'Quality Assurance',
        secondaryHref: '/quality',
      }}
    />
  );
}
