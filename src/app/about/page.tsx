import EditorialPage from '@/components/zc/editorial-page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'About Us',
  description: 'Learn about ZEROCAFF — crafting a calm, full-bodied caffeine-free coffee ritual for India and international markets.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <EditorialPage
      eyebrow="ABOUT ZEROCAFF"
      titleLead="Crafted for coffee lovers,"
      titleGold="without caffeine."
      intro="ZEROCAFF exists around one simple belief: enjoying the warmth, aroma, and comfort of a coffee cup should never force you into caffeine jitters, afternoon crashes, or sleepless nights."
      breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }]}
      image={{ src: '/images/zerocaff-pouch-front.webp', alt: 'ZEROCAFF 250g caffeine-free coffee pouch', caption: 'SIGNATURE 250 G FORMAT' }}
      highlights={[
        { label: 'Caffeine', value: '0 mg' },
        { label: 'Formats', value: '2 Sizes' },
        { label: 'Markets', value: '195 Countries' },
        { label: 'Origin', value: 'India' },
      ]}
      sectionHeading="What guides everything we make"
      cards={[
        { title: 'Intentional Daily Rituals', body: 'Designed for morning calm, focused afternoons, and late-evening cappuccinos or iced pours without sacrificing rest.' },
        { title: 'Transparent Ingredients', body: 'Every pack clearly discloses roasted chicory root extract, milk protein, vanillin, and flavourings along with allergen details.' },
        { title: 'Two Practical Formats', body: 'Available in a resealable 250 g stand-up zipper pouch and a compact countertop-ready 100 g glass jar.' },
        { title: 'Built for Global Access', body: 'Dispatched from India across 7 regional shipping zones covering 195 countries with multi-currency pricing.' },
      ]}
      callout={{
        eyebrow: 'EXPLORE MORE',
        title: 'Experience ZEROCAFF today.',
        body: 'Browse our caffeine-free formats or explore wholesale and international distribution partnerships.',
        ctaLabel: 'Shop All',
        ctaHref: '/shop',
        secondaryLabel: 'Our Story',
        secondaryHref: '/our-story',
      }}
    />
  );
}
