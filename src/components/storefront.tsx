'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  Leaf,
  LockKeyhole,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { pickLocalized } from '@/lib/catalog';
import {
  BrandReelSection,
  FeatureFilmSection,
  type FilmCopy,
  type ReelCopy,
} from '@/components/video-showcase';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

export default function Storefront() {
  const { products, locale, currency, exchangeRates, formatMoney, addToBag, t } = useStore();
  const [consent, setConsent] = useState(false);
  const [email, setEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [reelPauseSignal, setReelPauseSignal] = useState(0);
  const [filmPauseSignal, setFilmPauseSignal] = useState(0);

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get('newsletter');
    if (!status) return;
    const timer = window.setTimeout(() => {
      if (status === 'confirmed') setNewsletterMessage(t.newsletterConfirmed);
      else if (status === 'unsubscribed') setNewsletterMessage('You have been unsubscribed from newsletter emails.');
      else if (status === 'expired' || status === 'error' || status === 'invalid') {
        setNewsletterState('error');
        setNewsletterMessage(t.newsletterError);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [t.newsletterConfirmed, t.newsletterError]);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNewsletterState('loading');
    setNewsletterMessage('');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consent, locale }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error || t.newsletterError);
      setNewsletterState('success');
      setNewsletterMessage(data.message || t.newsletterSuccess);
      setEmail('');
      setConsent(false);
    } catch (error) {
      setNewsletterState('error');
      setNewsletterMessage(error instanceof Error ? error.message : t.newsletterError);
    }
  }

  const reelCopy: ReelCopy = {
    eyebrow: t.reelEyebrow,
    index: '01 / 02',
    titleLead: t.reelTitleLead,
    titleAccent: t.reelTitleAccent,
    description: t.reelDescription,
    statDuration: t.reelStatDuration,
    statDurationLabel: t.reelStatDurationLabel,
    statFormats: t.reelStatFormats,
    statFormatsLabel: t.reelStatFormatsLabel,
    statServes: t.reelStatServes,
    statServesLabel: t.reelStatServesLabel,
    ctaShop: t.shopNow,
    ctaFilm: t.reelCtaFilm,
    playLabel: t.reelPlay,
    pauseLabel: t.reelPause,
    muteLabel: t.reelMute,
    unmuteLabel: t.reelUnmute,
    replayLabel: t.reelReplay,
    badge: t.reelBadge,
    caption: t.reelCaption,
    errorText: t.videoError,
  };

  const filmCopy: FilmCopy = {
    eyebrow: t.filmEyebrow,
    index: '02 / 02',
    titleLead: t.filmTitleLead,
    titleAccent: t.filmTitleAccent,
    description: t.filmDescription,
    playCta: t.filmPlayCta,
    playAriaLabel: t.filmPlayAria,
    badge: t.filmBadge,
    chaptersHeading: t.filmChaptersHeading,
    audioNote: t.filmAudioNote,
    errorText: t.videoError,
    chapters: [
      { id: 'intro', index: '00', label: t.chIntro, time: 0, timeLabel: '0:00' },
      { id: 'ingredients', index: '00', label: t.chIngredients, time: 14, timeLabel: '0:14' },
      { id: 'cappuccino', index: '01', label: t.chCappuccino, time: 32, timeLabel: '0:32' },
      { id: 'latte', index: '02', label: t.chLatte, time: 42, timeLabel: '0:42' },
      { id: 'mocha', index: '03', label: t.chMocha, time: 52, timeLabel: '0:52' },
      { id: 'iced', index: '04', label: t.chIced, time: 60, timeLabel: '1:00' },
      { id: 'macchiato', index: '05', label: t.chMacchiato, time: 70, timeLabel: '1:10' },
      { id: 'martini', index: '06', label: t.chMartini, time: 80, timeLabel: '1:20' },
    ],
  };

  const heroTitleWords = t.heroTitle.split(' ');

  return (
    <main>
      <SiteHeader homeAnchors />

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow">
            <span />
            {t.heroEyebrow}
          </div>
          <h1>
            {heroTitleWords.slice(0, 3).join(' ')} <em>{heroTitleWords.slice(3).join(' ')}</em>
          </h1>
          <p className="hero-description">{t.heroText}</p>
          <div className="hero-actions">
            <a className="button button-dark" href="#shop">
              {t.shopNow}
              <ArrowRight size={17} />
            </a>
            <a className="text-link" href="#ritual">
              {t.discover}
              <ArrowDown size={15} />
            </a>
          </div>
          <div className="hero-footnote">
            <span className="gold-dot" />
            {t.caffeineFree}
            <span className="footnote-rule" />
            100% intentional moments
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-image-shell">
            <Image
              src="/images/zerocaff-pouch-front.webp"
              alt="ZEROCAFF caffeine-free coffee 250 gram pouch"
              fill
              priority
              sizes="(max-width: 800px) 90vw, 48vw"
              className="hero-product-image"
            />
            <div className="image-caption">
              <span>01 / THE SIGNATURE POUCH</span>
              <span>250 G</span>
            </div>
          </div>
          <div className="hero-stamp">
            <span>ZERO</span>
            <strong>CAF</strong>
            <small>CAFFEINE FREE</small>
          </div>
          <div className="hero-decoration">
            A BETTER
            <br />
            BREWING
            <br />
            <i>choice.</i>
          </div>
        </div>
      </section>

      <section className="value-strip" aria-label="Product details">
        <div>
          <Sparkles size={18} />
          <span>CAFFEINE-FREE</span>
        </div>
        <i />
        <div>
          <Leaf size={18} />
          <span>MADE FOR YOUR RITUAL</span>
        </div>
        <i />
        <div>
          <LockKeyhole size={18} />
          <span>WORLDWIDE CHECKOUT</span>
        </div>
      </section>

      <section className="collection-section section-pad" id="shop">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <span />
              THE COLLECTION
            </p>
            <h2>{t.productTitle}</h2>
            <p>{t.productIntro}</p>
          </div>
          <span className="section-index">01 — {String(products.length).padStart(2, '0')}</span>
        </div>
        <div className="product-grid">
          {products.map((product, idx) => {
            const localizedName = pickLocalized(product.nameMap, locale, product.name);
            const localizedBadge = pickLocalized(
              product.badgeMap,
              locale,
              product.badge || (idx === 0 ? t.signature : t.jar),
            );
            const isJar = product.slug.includes('jar');
            return (
              <article
                className={`product-card ${idx === 0 ? 'product-card-featured' : ''}`}
                key={product.slug}
              >
                <div className={`product-image-wrap ${isJar ? 'product-image-jar' : ''}`}>
                  <Link href={`/products/${product.slug}`} aria-label={localizedName}>
                    <Image
                      src={product.image}
                      alt={localizedName}
                      fill
                      sizes="(max-width: 700px) 90vw, 42vw"
                      className="product-image"
                    />
                  </Link>
                  <span className="product-badge">{localizedBadge}</span>
                  {product.available && (
                    <button
                      type="button"
                      className="quick-add"
                      onClick={() => addToBag(product.slug)}
                      aria-label={`${t.addToBag}: ${localizedName}`}
                    >
                      <Plus size={20} />
                    </button>
                  )}
                </div>
                <div className="product-details">
                  <div>
                    <Link href={`/products/${product.slug}`}>
                      <h3>{localizedName}</h3>
                    </Link>
                    <p>
                      {product.netWeight} · {localizedBadge}
                    </p>
                  </div>
                  <div className="product-price">
                    <strong>{formatMoney(product.priceInrPaise / 100)}</strong>
                    <small>
                      {currency === 'INR' ? 'MRP incl. GST' : exchangeRates.isLive ? t.liveFxLabel : t.fxNote}
                    </small>
                  </div>
                </div>
                <div className="product-actions-row">
                  <button
                    type="button"
                    className={`product-add-button ${!product.available ? 'product-add-disabled' : ''}`}
                    disabled={!product.available}
                    onClick={() => addToBag(product.slug)}
                  >
                    {product.available ? t.addToBag : t.outOfStock}
                    {product.available && <ArrowRight size={16} />}
                  </button>
                  <Link href={`/products/${product.slug}`} className="product-detail-link">
                    {t.viewDetails}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <p className="pricing-note">
          Prices in India are MRP inclusive of applicable GST. International orders are dispatched as zero-rated exports from India; local import duties or VAT may apply on delivery.
        </p>
      </section>

      <BrandReelSection
        copy={reelCopy}
        pauseSignal={reelPauseSignal}
        onUnmuteOrManualPlay={() => setFilmPauseSignal((count) => count + 1)}
      />

      <section className="ritual-section" id="ritual">
        <div className="ritual-topline">
          <p className="eyebrow">
            <span />
            THE ZEROCAFF POINT OF VIEW
          </p>
          <span>02 / THE RITUAL</span>
        </div>
        <div className="ritual-heading">
          <h2>{t.whyTitle}</h2>
          <p>{t.whyText}</p>
        </div>
        <div className="ritual-cards">
          <article>
            <span className="ritual-number">01</span>
            <div className="ritual-icon">
              <Leaf size={22} />
            </div>
            <h3>{t.point1Title}</h3>
            <p>{t.point1Text}</p>
          </article>
          <article>
            <span className="ritual-number">02</span>
            <div className="ritual-icon">
              <Sparkles size={22} />
            </div>
            <h3>{t.point2Title}</h3>
            <p>{t.point2Text}</p>
          </article>
          <article>
            <span className="ritual-number">03</span>
            <div className="ritual-icon">
              <ShoppingBag size={22} />
            </div>
            <h3>{t.point3Title}</h3>
            <p>{t.point3Text}</p>
          </article>
        </div>
      </section>

      <section className="story-section section-pad" id="story">
        <div className="story-image">
          <Image
            src="/images/zerocaff-pouch-front-back.webp"
            alt="Front and back of the ZEROCAFF caffeine-free coffee pouch"
            fill
            sizes="(max-width: 800px) 90vw, 45vw"
            className="story-photo"
          />
          <span>THE DETAILS MATTER.</span>
        </div>
        <div className="story-copy">
          <p className="eyebrow">
            <span />
            A NOTE FROM ZEROCAFF
          </p>
          <h2>{t.storyTitle}</h2>
          <p>{t.storyText}</p>
          <a href="#shop" className="text-link text-link-dark">
            {t.storyCta}
            <ArrowRight size={16} />
          </a>
          <div className="story-signature">
            ZEROCAFF <span>— SAY NO TO CAFFEINE</span>
          </div>
        </div>
      </section>

      <FeatureFilmSection
        copy={filmCopy}
        pauseSignal={filmPauseSignal}
        onStartPlayback={() => setReelPauseSignal((count) => count + 1)}
      />

      <section className="newsletter-section">
        <div className="newsletter-symbol">
          <Image src="/images/zerocaff-logo.webp" alt="ZEROCAFF emblem" width={61} height={61} />
        </div>
        <div className="newsletter-copy">
          <p className="eyebrow">
            <span />
            STAY IN THE LOOP
          </p>
          <h2>{t.newsletterTitle}</h2>
          <p>{t.newsletterText}</p>
        </div>
        <form className="newsletter-form" onSubmit={subscribe}>
          <div className="newsletter-input-row">
            <input
              type="email"
              required
              maxLength={254}
              placeholder={t.emailPlaceholder}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-label={t.emailPlaceholder}
            />
            <button type="submit" disabled={newsletterState === 'loading'}>
              {newsletterState === 'loading' ? '...' : t.subscribe}
              <ArrowRight size={16} />
            </button>
          </div>
          <label className="consent-label">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              required
            />
            <span>{t.consent}</span>
          </label>
          {newsletterMessage && (
            <p
              className={`newsletter-feedback ${newsletterState === 'error' ? 'is-error' : ''}`}
              role="status"
            >
              {newsletterMessage}
            </p>
          )}
        </form>
      </section>

      <section className="faq-section section-pad" id="faq">
        <div>
          <p className="eyebrow">
            <span />
            A FEW THINGS TO KNOW
          </p>
          <h2>
            Good questions.
            <br />
            <em>Clear answers.</em>
          </h2>
        </div>
        <div className="faq-list">
          <details>
            <summary>
              What is inside ZEROCAFF? <ChevronDown size={18} />
            </summary>
            <p>
              ZEROCAFF blends chicory root extract, milk protein, vanillin, and flavourings for a smooth, caffeine-free coffee experience. Allergen notice: contains milk.
            </p>
          </details>
          <details>
            <summary>
              Where do you ship &amp; how long does delivery take? <ChevronDown size={18} />
            </summary>
            <p>
              We ship across India (2–5 business days, free on orders ₹1,999+) as well as UAE &amp; Gulf, Asia-Pacific, UK &amp; Europe, and North America (5–14 business days). Exact rates and estimates appear dynamically at checkout.
            </p>
          </details>
          <details>
            <summary>
              Which payment methods and currencies are supported? <ChevronDown size={18} />
            </summary>
            <p>
              Online payments run securely through Razorpay (UPI, domestic and international cards, and netbanking) with daily refreshed FX rates across INR, USD, EUR, GBP, AED, CAD, AUD, SGD, and JPY. Cash on Delivery is also available across eligible Indian addresses.
            </p>
          </details>
          <details>
            <summary>
              How do I track an order? <ChevronDown size={18} />
            </summary>
            <p>
              Every confirmed order sends an email receipt via Resend with your order number and updates automatically when shipped with carrier tracking. Signed-in customers can view full order history anytime under Account.
            </p>
          </details>
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
