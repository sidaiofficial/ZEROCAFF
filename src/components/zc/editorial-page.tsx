import Image from 'next/image';
import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

export type EditorialCard = {
  index?: string;
  title: string;
  body: string;
  tag?: string;
  href?: string;
  linkLabel?: string;
};

export type EditorialProps = {
  eyebrow: string;
  titleLead: string;
  titleGold?: string;
  intro: string;
  breadcrumbs: Array<{ name: string; path: string }>;
  image?: { src: string; alt: string; caption?: string };
  highlights?: Array<{ label: string; value: string }>;
  sectionHeading?: string;
  cards: EditorialCard[];
  callout?: { eyebrow: string; title: string; body: string; ctaLabel: string; ctaHref: string; secondaryLabel?: string; secondaryHref?: string };
};

export default function EditorialPage({
  eyebrow,
  titleLead,
  titleGold,
  intro,
  breadcrumbs,
  image,
  highlights,
  sectionHeading,
  cards,
  callout,
}: EditorialProps) {
  const jsonLd = buildBreadcrumbJsonLd(breadcrumbs);

  return (
    <main className="zc-page-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <section className="zc-page-hero section-pad-tight">
        <nav className="zc-breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((b, i) => (
            <span key={b.path}>
              {i > 0 && <span aria-hidden="true"> / </span>}
              {i === breadcrumbs.length - 1 ? (
                <span className="is-current">{b.name}</span>
              ) : (
                <Link href={b.path}>{b.name}</Link>
              )}
            </span>
          ))}
        </nav>

        <div className={image ? 'zc-page-hero-grid' : 'zc-page-hero-single'}>
          <div>
            <p className="eyebrow">
              <span />
              {eyebrow}
            </p>
            <h1>
              {titleLead} {titleGold && <em>{titleGold}</em>}
            </h1>
            <p className="zc-page-intro">{intro}</p>
            {highlights && highlights.length > 0 && (
              <dl className="zc-highlights-row">
                {highlights.map((h) => (
                  <div key={h.label}>
                    <dt>{h.label}</dt>
                    <dd>{h.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {image && (
            <div className="zc-page-hero-media">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="(max-width: 900px) 92vw, 44vw"
                style={{ objectFit: 'cover' }}
              />
              {image.caption && <span className="zc-media-caption">{image.caption}</span>}
            </div>
          )}
        </div>
      </section>

      <section className="section-pad-tight zc-editorial-body">
        {sectionHeading && (
          <h2 className="zc-section-h2">{sectionHeading}</h2>
        )}
        <div className="zc-editorial-grid">
          {cards.map((card, idx) => (
            <article key={card.title} className="zc-editorial-card">
              <div className="zc-editorial-card-top">
                <span className="zc-editorial-num">{card.index || String(idx + 1).padStart(2, '0')}</span>
                {card.tag && <span className="zc-editorial-tag">{card.tag}</span>}
              </div>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
              {card.href && card.linkLabel && (
                <Link href={card.href} className="zc-card-link">
                  {card.linkLabel} →
                </Link>
              )}
            </article>
          ))}
        </div>

        {callout && (
          <div className="zc-cta-banner">
            <div>
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span />
                {callout.eyebrow}
              </p>
              <h2>{callout.title}</h2>
              <p>{callout.body}</p>
            </div>
            <div className="zc-cta-banner-actions">
              <Link href={callout.ctaHref} className="button button-gold">
                {callout.ctaLabel}
              </Link>
              {callout.secondaryHref && callout.secondaryLabel && (
                <Link href={callout.secondaryHref} className="button button-outline">
                  {callout.secondaryLabel}
                </Link>
              )}
            </div>
          </div>
        )}
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
