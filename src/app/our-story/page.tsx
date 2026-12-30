import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Our Story',
  description: 'How ZEROCAFF began as a mindful alternative to conventional caffeinated coffee — built around choice, flavour, and rest.',
  path: '/our-story',
});

export default function OurStoryPage() {
  return (
    <EditorialPage
      eyebrow="OUR STORY"
      titleLead="A different kind of"
      titleGold="coffee moment."
      intro="Millions of people love the pause a cup of coffee creates — yet want to step away from caffeine dependency. ZEROCAFF started to make the caffeine-free option feel deliberate, elevated, and never like a compromise."
      breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Our Story', path: '/our-story' }]}
      image={{ src: '/images/zerocaff-pouch-front-back.webp', alt: 'Front and back of the ZEROCAFF pouch', caption: 'DESIGNED WITH CLARITY' }}
      sectionHeading="From idea to global cup"
      cards={[
        { title: 'The Observation', body: 'Most people don’t just crave caffeine — they crave the aroma, the creamy froth, the break between meetings, and the evening wind-down.' },
        { title: 'The Formulation', body: 'Roasted chicory root extract blended with milk protein, vanillin, and smooth flavour notes delivers café-style comfort with zero caffeine.' },
        { title: 'The Versatility', body: 'Crafted to shine hot or iced across six signature pours: Cappuccino, Latte, Mocha, Iced Coffee, Caramel Macchiato, and Espresso Martini.' },
        { title: 'The Global Vision', body: 'Born in India and packed for export readiness, bringing a calm daily ritual to homes, cafés, and partners worldwide.' },
      ]}
      callout={{
        eyebrow: 'WATCH THE RECIPES',
        title: 'Six ways to make it yours.',
        body: 'Watch the full ZEROCAFF brand film and explore step-by-step café pours you can craft at home.',
        ctaLabel: 'Watch Film',
        ctaHref: '/#film',
        secondaryLabel: 'Shop Collection',
        secondaryHref: '/shop',
      }}
    />
  );
}
