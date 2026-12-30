import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Why ZEROCAFF',
  description: 'Discover why coffee lovers choose ZEROCAFF — zero caffeine, smooth roasted character, versatile hot or iced pours, and transparent ingredients.',
  path: '/why-zerocaff',
});

export default function WhyZerocaffPage() {
  return (
    <EditorialPage
      eyebrow="WHY ZEROCAFF"
      titleLead="Coffee, strictly on"
      titleGold="your terms."
      intro="Whether you are cutting back on caffeine, safeguarding sleep quality, or simply craving a rich evening cup, ZEROCAFF fits effortlessly into every hour of your day."
      breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Why ZEROCAFF', path: '/why-zerocaff' }]}
      image={{ src: '/images/zerocaff-jar-100g.webp', alt: 'ZEROCAFF 100g everyday glass coffee jar', caption: 'EVERYDAY 100 G JAR' }}
      cards={[
        { title: 'Naturally Caffeine-Free Ritual', body: 'Enjoy morning warmth or a 9 PM latte without jitters, heart-racing spikes, or disrupted sleep cycles.' },
        { title: 'Hot or Iced Versatility', body: 'Dissolves cleanly into hot milk, steamed foam, or cold milk over ice — no espresso machine required.' },
        { title: 'Airtight Aroma Protection', body: 'Resealable stand-up pouches and tight-lid jars preserve smooth roasted notes from the first scoop to the last.' },
        { title: 'Clear Allergen Labelling', body: 'Straightforward formulation listing chicory root extract, milk protein, vanillin, and flavourings. Contains milk.' },
      ]}
      callout={{
        eyebrow: 'COMPARE FORMATS',
        title: 'Choose the 250g pouch or 100g jar.',
        body: 'Compare net weight, price per gram, and packaging side by side.',
        ctaLabel: 'Compare Products',
        ctaHref: '/compare',
        secondaryLabel: 'Shop All',
        secondaryHref: '/shop',
      }}
    />
  );
}
