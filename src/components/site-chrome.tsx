'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  UserRound,
  X,
  Youtube,
} from 'lucide-react';
import { siteConfig } from '@/lib/site';
import { isValidEmail } from '@/lib/validation';
import {
  GlobalSelectorModal,
  GlobalSelectorTrigger,
} from '@/components/locale-currency-selector';
import { useStore } from '@/components/store-context';

export function SiteHeader({ homeAnchors = false }: { homeAnchors?: boolean }) {
  const { cartCount, setCartOpen, t, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const prefix = homeAnchors ? '' : '/';

  function renderControls() {
    return (
      <div className="locale-controls">
        <GlobalSelectorTrigger variant="header" />
        <Link
          className="account-icon-link"
          href={user?.role === 'admin' ? '/admin' : '/account'}
          aria-label={user ? `${t.account} (${user.email})` : t.account}
          title={user?.role === 'admin' ? t.admin : t.account}
        >
          <UserRound size={17} strokeWidth={1.7} />
        </Link>
        <button
          type="button"
          className="bag-button"
          onClick={() => {
            setMobileMenuOpen(false);
            setCartOpen(true);
          }}
          aria-label={`${t.bag}, ${cartCount} items`}
        >
          <ShoppingBag size={19} strokeWidth={1.7} />
          <span>{cartCount}</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <header className="site-header">
        <Link className="brand-lockup" href={homeAnchors ? '#top' : '/'} aria-label="ZEROCAFF home">
          <span className="brand-mark">
            <Image src="/images/zerocaff-logo.webp" alt="" width={48} height={48} priority />
          </span>
          <span className="brand-wordmark">
            ZEROCAFF<span>SAY NO TO CAFFEINE</span>
          </span>
        </Link>
        <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <Link href={`${prefix}#shop`} onClick={() => setMobileMenuOpen(false)}>
            {t.shop}
          </Link>
          <Link href={`${prefix}#story`} onClick={() => setMobileMenuOpen(false)}>
            {t.story}
          </Link>
          <Link href={`${prefix}#ritual`} onClick={() => setMobileMenuOpen(false)}>
            {t.ritual}
          </Link>
          <Link href={`${prefix}#faq`} onClick={() => setMobileMenuOpen(false)}>
            {t.faq}
          </Link>
        </nav>
        <div className="desktop-controls">{renderControls()}</div>
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>
      {mobileMenuOpen && <div className="mobile-controls-wrap">{renderControls()}</div>}
      <GlobalSelectorModal />
    </>
  );
}

export function SiteFooter() {
  const { t, user, locale } = useStore();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!isValidEmail(cleaned)) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }
    if (!consent) {
      setStatus('error');
      setFeedback('Please tick the box to confirm email updates.');
      return;
    }

    setStatus('loading');
    setFeedback('');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleaned, consent: true, locale }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not subscribe right now.');
      setStatus('success');
      setFeedback(data.message || 'Please check your inbox to confirm your email.');
      setEmail('');
      setConsent(false);
    } catch (err) {
      setStatus('error');
      setFeedback(err instanceof Error ? err.message : 'Could not subscribe right now.');
    }
  }

  return (
    <footer className="site-footer zc-lux-footer">
      <div className="zc-footer-top">
        <div className="zc-footer-brand-row">
          <Link className="brand-lockup footer-brand" href="/">
            <span className="brand-mark">
              <Image src="/images/zerocaff-logo.webp" alt="ZEROCAFF logo" width={44} height={44} />
            </span>
            <span className="brand-wordmark">
              ZEROCAFF<span>SAY NO TO CAFFEINE</span>
            </span>
          </Link>
          <GlobalSelectorTrigger variant="footer" />
        </div>
        <p className="zc-footer-tagline">{siteConfig.tagline}</p>
      </div>

      <div className="zc-footer-columns" aria-label="Footer navigation">
        <div className="zc-footer-col">
          <h3>EXPLORE</h3>
          <ul>
            <li><Link href="/#shop">Shop All</Link></li>
            <li><Link href="/#story">Our Story</Link></li>
            <li><Link href="/#ritual">Why ZEROCAFF</Link></li>
            <li><Link href="/#film">Recipes</Link></li>
          </ul>
        </div>

        <div className="zc-footer-col">
          <h3>BUSINESS</h3>
          <ul>
            <li><Link href="/contact?subject=Wholesale">Wholesale</Link></li>
            <li><Link href="/contact?subject=Distributors">Distributors</Link></li>
            <li><Link href="/contact?subject=Private%20Label">Private Label</Link></li>
            <li><Link href="/contact?subject=Export%20Enquiries">Export Enquiries</Link></li>
          </ul>
        </div>

        <div className="zc-footer-col">
          <h3>SUPPORT</h3>
          <ul>
            <li><Link href="/contact">Contact Us</Link></li>
            <li><Link href="/contact?subject=Help%20Center">Help Center</Link></li>
            <li><Link href="/account">Order Tracking</Link></li>
            <li><Link href="/#faq">FAQs</Link></li>
          </ul>
        </div>

        <div className="zc-footer-col">
          <h3>GLOBAL</h3>
          <ul>
            <li><Link href="/shipping#worldwide">Worldwide Presence</Link></li>
            <li><Link href="/shipping#countries">Countries</Link></li>
            <li><Link href="/shipping">Shipping</Link></li>
            <li><Link href="/contact?subject=Global%20Partners">Global Partners</Link></li>
          </ul>
        </div>
      </div>

      <div className="zc-footer-newsletter">
        <h3>NEWSLETTER</h3>
        <p>Subscribe for ZEROCAFF news and product updates.</p>
        <form onSubmit={handleNewsletterSubmit} noValidate>
          <div className="zc-footer-input-box">
            <input
              type="email"
              name="newsletter-email"
              maxLength={254}
              placeholder="Enter your email address"
              aria-label="Email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== 'idle') {
                  setStatus('idle');
                  setFeedback('');
                }
              }}
            />
            <button type="submit" disabled={status === 'loading'}>
              {status === 'loading' ? 'SENDING...' : 'SUBSCRIBE'}
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <label className="zc-footer-consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                if (status === 'error') {
                  setStatus('idle');
                  setFeedback('');
                }
              }}
            />
            <span>I agree to receive email updates from ZEROCAFF and can unsubscribe anytime.</span>
          </label>
          {feedback && (
            <p
              className={`zc-footer-feedback ${status === 'error' ? 'is-error' : 'is-success'}`}
              role="status"
            >
              {feedback}
            </p>
          )}
        </form>
      </div>

      <div className="zc-footer-bottom">
        <div className="zc-footer-legal-row">
          <div className="zc-footer-legal">
            <Link href="/privacy">Privacy Policy</Link>
            <span aria-hidden="true">·</span>
            <Link href="/terms">Terms &amp; Conditions</Link>
            <span aria-hidden="true">·</span>
            <Link href="/cookies">Cookies Policy</Link>
            {user?.role === 'admin' && (
              <>
                <span aria-hidden="true">·</span>
                <Link href="/admin">Admin</Link>
              </>
            )}
          </div>
          <div className="zc-footer-socials" aria-label="Social media">
            <a href={siteConfig.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram size={18} strokeWidth={1.7} />
            </a>
            <a href={siteConfig.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
              <Facebook size={18} strokeWidth={1.7} />
            </a>
            <a href={siteConfig.social.youtube} target="_blank" rel="noreferrer" aria-label="YouTube">
              <Youtube size={18} strokeWidth={1.7} />
            </a>
            <a href={siteConfig.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Linkedin size={18} strokeWidth={1.7} />
            </a>
          </div>
        </div>
        <div className="zc-footer-copy-row">
          <span>© ZEROCAFF. All Rights Reserved.</span>
          <span className="zc-footer-ship-note">{t.announcement}</span>
        </div>
      </div>
    </footer>
  );
}

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartItems,
    cartCount,
    subtotalInrPaise,
    updateQuantity,
    removeFromBag,
    formatMoney,
    t,
  } = useStore();

  if (!cartOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setCartOpen(false);
      }}
    >
      <aside className="cart-drawer" aria-label={t.bag}>
        <div className="drawer-header">
          <div>
            <span className="eyebrow drawer-brand-row">
              <Image
                src="/images/zerocaff-logo.webp"
                alt=""
                width={22}
                height={22}
                className="drawer-brand-icon"
              />
              ZEROCAFF
            </span>
            <h2>
              {t.bag} <small>({cartCount})</small>
            </h2>
          </div>
          <button type="button" onClick={() => setCartOpen(false)} aria-label="Close bag">
            <X size={22} />
          </button>
        </div>
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={34} strokeWidth={1.2} />
            <p>{t.emptyBag}</p>
            <Link
              href="/#shop"
              className="button button-dark"
              onClick={() => setCartOpen(false)}
            >
              {t.shopNow}
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-lines">
              {cartItems.map(({ id, quantity, product }) => (
                <div className="cart-line" key={id}>
                  <Link
                    href={`/products/${product.slug}`}
                    className="cart-thumb"
                    onClick={() => setCartOpen(false)}
                  >
                    <Image src={product.image} alt={product.name} fill sizes="84px" />
                  </Link>
                  <div className="cart-line-info">
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={() => setCartOpen(false)}
                    >
                      <h3>{product.name}</h3>
                    </Link>
                    <p>{product.netWeight}</p>
                    <strong>{formatMoney(product.priceInrPaise / 100)}</strong>
                    <div className="quantity-control">
                      <button
                        type="button"
                        onClick={() => updateQuantity(id, -1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(id, 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="remove-line"
                    onClick={() => removeFromBag(id)}
                  >
                    {t.remove}
                  </button>
                </div>
              ))}
            </div>
            <div className="drawer-footer">
              <div className="subtotal-row">
                <span>{t.subtotal}</span>
                <strong>{formatMoney(subtotalInrPaise / 100)}</strong>
              </div>
              <p>{t.checkoutNote}</p>
              <Link
                href="/checkout"
                className="button button-dark checkout-cta-link"
                onClick={() => setCartOpen(false)}
              >
                {t.checkout}
                <ArrowRight size={16} />
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
