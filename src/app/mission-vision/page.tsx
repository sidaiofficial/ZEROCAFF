import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Mission & Vision',
  description: 'Our mission is to make caffeine-free coffee mainstream, refined, and globally accessible across 195 countries.',
  path: '/mission-vision',
});

export default function MissionVisionPage() {
  return (
    <EditorialPage
      eyebrow="MISSION & VISION"
      titleLead="Redefining the"
      titleGold="daily ritual."
      intro="We believe wellness and indulgence belong in the same cup. Our long-term ambition is to establish ZEROCAFF as the trusted global benchmark for caffeine-free coffee experiences."
      breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Mission & Vision', path: '/mission-vision' }]}
      highlights={[
        { label: 'Mission', value: 'Zero Caffeine' },
        { label: 'Reach', value: 'Global' },
        { label: 'Standard', value: 'Transparent' },
      ]}
      cards={[
        { tag: 'Mission', title: 'Keep the ritual, remove the crash', body: 'Offer an unmistakably smooth, café-worthy beverage that lets people choose when — and if — they consume caffeine.' },
        { tag: 'Vision', title: 'Global shelf & home presence', body: 'Build reliable consumer shipping and regional B2B distribution across Africa, Asia, Europe, the Americas, and Oceania.' },
        { tag: 'Values', title: 'Clarity over hype', body: 'Accurate ingredient disclosure, straightforward allergen notices, and honest product communication on every pack and page.' },
        { tag: 'Craft', title: 'Consistency in every serve', body: 'Batch-tracked packaging and protective seals keep aroma intact from our dispatch center to kitchens around the world.' },
      ]}
      callout={{
        eyebrow: 'PARTNER WITH US',
        title: 'Grow the caffeine-free category.',
        body: 'We welcome wholesale buyers, importers, cafés, and distributors across international markets.',
        ctaLabel: 'Business Overview',
        ctaHref: '/business',
        secondaryLabel: 'Request a Quote',
        secondaryHref: '/business/request-quote',
      }}
    />
  );
}
