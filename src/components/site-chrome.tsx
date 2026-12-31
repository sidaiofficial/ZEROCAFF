'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Facebook,
  Heart,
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
import { openCookieSettings } from '@/lib/cookie-consent';
import { isValidEmail } from '@/lib/validation';
import {
  GlobalSelectorModal,
  GlobalSelectorTrigger,
} from '@/components/locale-currency-selector';
import { useStore } from '@/components/store-context';

export function SiteHeader({ homeAnchors = false }: { homeAnchors?: boolean }) {
  const { cartCount, wishlistCount, setCartOpen, t, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);
  const homePrefix = homeAnchors ? '' : '/';

  function renderControls() {
    return (
      <div className="locale-controls">
        <GlobalSelectorTrigger variant="header" />
        <Link
          className="account-icon-link"
          href="/wishlist"
          aria-label={`Wishlist, ${wishlistCount} saved items`}
          title="Wishlist"
          style={{ position: 'relative' }}
          onClick={closeMenu}
        >
          <Heart size={16} strokeWidth={1.7} />
          {wishlistCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -4,
                right: -5,
                fontSize: 8,
                fontWeight: 700,
                background: '#c9a849',
                color: '#080808',
                borderRadius: 999,
                minWidth: 14,
                height: 14,
                display: 'grid',
                placeItems: 'center',
                padding: '0 3px',
              }}
            >
              {wishlistCount}
            </span>
          )}
        </Link>

        <div className="zc-nav-group" style={{ height: 'auto' }}>
          <Link
            className="account-icon-link"
            href={user?.role === 'admin' ? '/admin' : '/account'}
            aria-label={user ? `${t.account} (${user.email})` : t.account}
            title={user?.role === 'admin' ? t.admin : t.account}
            onClick={closeMenu}
          >
            <UserRound size={17} strokeWidth={1.7} />
          </Link>
          <div className="zc-nav-dropdown" style={{ left: 'auto', right: 0, minWidth: 210 }}>
            <span className="zc-mega-col-title">My Account</span>
            {user ? (
              <>
                <Link href="/account" onClick={closeMenu}>Dashboard</Link>
                <Link href="/account/profile" onClick={closeMenu}>My Profile</Link>
                <Link href="/account/orders" onClick={closeMenu}>My Orders</Link>
                <Link href="/account/addresses" onClick={closeMenu}>Addresses</Link>
                <Link href="/account/reviews" onClick={closeMenu}>My Reviews</Link>
                <Link href="/account/subscriptions" onClick={closeMenu}>My Subscriptions</Link>
                <Link href="/account/settings" onClick={closeMenu}>Account Settings</Link>
                {user.role === 'admin' && (
                  <Link href="/admin" onClick={closeMenu}>Admin Panel</Link>
                )}
              </>
            ) : (
              <>
                <Link href="/login" onClick={closeMenu}>Sign In</Link>
                <Link href="/register" onClick={closeMenu}>Create Account</Link>
                <Link href="/forgot-password" onClick={closeMenu}>Forgot Password</Link>
                <Link href="/account" onClick={closeMenu}>Account Overview</Link>
                <Link href="/business/login" onClick={closeMenu}>Business Portal Login</Link>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          className="bag-button"
          onClick={() => {
            closeMenu();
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
          {/* Shop Mega Menu */}
          <div className="zc-nav-group">
            <button type="button" className="zc-nav-trigger">
              <span>Shop</span>
              <ChevronDown size={12} aria-hidden="true" />
            </button>
            <div className="zc-nav-dropdown">
              <div className="zc-mega-grid">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="zc-mega-col-title">Collections</span>
                  <Link href="/shop" onClick={closeMenu}>Shop All</Link>
                  <Link href="/shop/coffee" onClick={closeMenu}>Coffee Collection</Link>
                  <Link href="/shop/best-sellers" onClick={closeMenu}>Best Sellers</Link>
                  <Link href="/shop/new-arrivals" onClick={closeMenu}>New Arrivals</Link>
                  <Link href="/collections/bundles" onClick={closeMenu}>Bundles</Link>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="zc-mega-col-title">Shopping</span>
                  <Link href="/compare" onClick={closeMenu}>Compare Products</Link>
                  <Link href="/subscriptions" onClick={closeMenu}>Subscriptions</Link>
                  <Link href="/wishlist" onClick={closeMenu}>Wishlist</Link>
                  <Link href="/cart" onClick={closeMenu}>Shopping Cart</Link>
                  <Link href="/checkout" onClick={closeMenu}>Checkout</Link>
                </div>
              </div>
            </div>
          </div>

          {/* Explore & About ZEROCAFF Mega Menu */}
          <div className="zc-nav-group">
            <button type="button" className="zc-nav-trigger">
              <span>Explore</span>
              <ChevronDown size={12} aria-hidden="true" />
            </button>
            <div className="zc-nav-dropdown">
              <div className="zc-mega-grid">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="zc-mega-col-title">About ZEROCAFF</span>
                  <Link href="/about" onClick={closeMenu}>About Us</Link>
                  <Link href="/our-story" onClick={closeMenu}>Our Story</Link>
                  <Link href="/mission-vision" onClick={closeMenu}>Mission &amp; Vision</Link>
                  <Link href="/why-zerocaff" onClick={closeMenu}>Why ZEROCAFF</Link>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="zc-mega-col-title">Craft &amp; Standards</span>
                  <Link href="/ingredients" onClick={closeMenu}>Our Ingredients</Link>
                  <Link href="/manufacturing" onClick={closeMenu}>Manufacturing</Link>
                  <Link href="/quality" onClick={closeMenu}>Quality Assurance</Link>
                  <Link href="/certifications" onClick={closeMenu}>Certifications</Link>
                  <Link href="/blog" onClick={closeMenu}>Blog &amp; Journal</Link>
                  <Link href={`${homePrefix}#film`} onClick={closeMenu}>Recipes &amp; Films</Link>
                </div>
              </div>
            </div>
          </div>

          {/* Business Mega Menu */}
          <div className="zc-nav-group">
            <button type="button" className="zc-nav-trigger">
              <span>Business</span>
              <ChevronDown size={12} aria-hidden="true" />
            </button>
            <div className="zc-nav-dropdown">
              <div className="zc-mega-grid">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="zc-mega-col-title">Trade Programmes</span>
                  <Link href="/business" onClick={closeMenu}>B2B Overview</Link>
                  <Link href="/business/wholesale" onClick={closeMenu}>Wholesale</Link>
                  <Link href="/business/distributor" onClick={closeMenu}>Become a Distributor</Link>
                  <Link href="/business/partner" onClick={closeMenu}>Become a Partner</Link>
                  <Link href="/business/private-label" onClick={closeMenu}>Private Label</Link>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="zc-mega-col-title">Export &amp; Portal</span>
                  <Link href="/business/export" onClick={closeMenu}>Export &amp; Import</Link>
                  <Link href="/business/request-quote" onClick={closeMenu}>Request a Quote</Link>
                  <Link href="/business/register" onClick={closeMenu}>Business Registration</Link>
                  <Link href="/business/login" onClick={closeMenu}>Business Login</Link>
                  <Link href="/business/dashboard" onClick={closeMenu}>Business Dashboard</Link>
                </div>
              </div>
            </div>
          </div>

          {/* Global Menu */}
          <div className="zc-nav-group">
            <button type="button" className="zc-nav-trigger">
              <span>Global</span>
              <ChevronDown size={12} aria-hidden="true" />
            </button>
            <div className="zc-nav-dropdown">
              <span className="zc-mega-col-title">International</span>
              <Link href="/global" onClick={closeMenu}>Global Presence</Link>
              <Link href="/countries" onClick={closeMenu}>Country Directory (195)</Link>
              <Link href="/shipping" onClick={closeMenu}>International Shipping</Link>
              <Link href="/global/partners" onClick={closeMenu}>Regional Partners</Link>
            </div>
          </div>

          {/* Support Menu */}
          <div className="zc-nav-group">
            <button type="button" className="zc-nav-trigger">
              <span>Support</span>
              <ChevronDown size={12} aria-hidden="true" />
            </button>
            <div className="zc-nav-dropdown">
              <span className="zc-mega-col-title">Help &amp; Orders</span>
              <Link href="/contact" onClick={closeMenu}>Contact Us</Link>
              <Link href="/account/orders" onClick={closeMenu}>Track Order</Link>
              <Link href="/shipping" onClick={closeMenu}>Shipping Guide</Link>
              <Link href="/refunds" onClick={closeMenu}>Returns &amp; Refunds</Link>
              <Link href={`${homePrefix}#faq`} onClick={closeMenu}>FAQs</Link>
            </div>
          </div>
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
  const { t, user, locale, latestBlogs } = useStore();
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

      <div className="zc-footer-columns zc-footer-columns-6" aria-label="Footer navigation">
        <div className="zc-footer-col">
          <h3>EXPLORE</h3>
          <ul>
            <li><Link href="/">Homepage</Link></li>
            <li><Link href="/shop">Shop All</Link></li>
            <li><Link href="/collections/bundles">Bundles</Link></li>
            <li><Link href="/compare">Product Comparison</Link></li>
            <li><Link href="/subscriptions">Subscriptions</Link></li>
            <li><Link href="/blog">Blog &amp; Journal</Link></li>
            <li><Link href="/#film">Recipes &amp; Films</Link></li>
          </ul>
        </div>

        <div className="zc-footer-col">
          <h3>ABOUT ZEROCAFF</h3>
          <ul>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/our-story">Our Story</Link></li>
            <li><Link href="/mission-vision">Mission &amp; Vision</Link></li>
            <li><Link href="/why-zerocaff">Why ZEROCAFF</Link></li>
            <li><Link href="/ingredients">Our Ingredients</Link></li>
            <li><Link href="/manufacturing">Manufacturing</Link></li>
            <li><Link href="/quality">Quality Assurance</Link></li>
            <li><Link href="/certifications">Certifications</Link></li>
          </ul>
        </div>

        <div className="zc-footer-col">
          <h3>SHOP</h3>
          <ul>
            <li><Link href="/shop/coffee">Coffee Collection</Link></li>
            <li><Link href="/shop/best-sellers">Best Sellers</Link></li>
            <li><Link href="/shop/new-arrivals">New Arrivals</Link></li>
            <li><Link href="/wishlist">Wishlist</Link></li>
            <li><Link href="/cart">Cart</Link></li>
            <li><Link href="/checkout">Checkout</Link></li>
          </ul>
        </div>

        <div className="zc-footer-col">
          <h3>BUSINESS</h3>
          <ul>
            <li><Link href="/business">B2B Overview</Link></li>
            <li><Link href="/business/wholesale">Wholesale</Link></li>
            <li><Link href="/business/distributor">Become a Distributor</Link></li>
            <li><Link href="/business/partner">Become a Partner</Link></li>
            <li><Link href="/business/private-label">Private Label</Link></li>
            <li><Link href="/business/export">Export &amp; Import</Link></li>
            <li><Link href="/business/request-quote">Request a Quote</Link></li>
            <li><Link href="/business/dashboard">Business Dashboard</Link></li>
          </ul>
        </div>

        <div className="zc-footer-col">
          <h3>GLOBAL</h3>
          <ul>
            <li><Link href="/global">Worldwide Presence</Link></li>
            <li><Link href="/countries">Countries (195)</Link></li>
            <li><Link href="/shipping">International Shipping</Link></li>
            <li><Link href="/global/partners">Regional Partners</Link></li>
          </ul>
        </div>

        <div className="zc-footer-col">
          <h3>SUPPORT &amp; ACCOUNT</h3>
          <ul>
            <li><Link href="/contact">Contact Us</Link></li>
            <li><Link href="/account">My Account</Link></li>
            <li><Link href="/account/orders">Order Tracking</Link></li>
            <li><Link href="/account/reviews">My Reviews</Link></li>
            <li><Link href="/refunds">Returns &amp; Refunds</Link></li>
            <li><Link href="/login">Sign In</Link></li>
            <li><Link href="/register">Register</Link></li>
            <li><Link href="/#faq">FAQs</Link></li>
          </ul>
        </div>
      </div>

      {latestBlogs.length > 0 && (
        <div className="zc-footer-blog" aria-label="Latest blog posts">
          <div className="zc-footer-blog-head">
            <h3>BLOG</h3>
            <Link href="/blog" className="zc-footer-blog-all">
              View All Articles <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
          <div className="zc-footer-blog-grid">
            {latestBlogs.slice(0, 4).map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="zc-footer-blog-item">
                <span>{post.category}</span>
                <strong>{post.title}</strong>
              </Link>
            ))}
          </div>
        </div>
      )}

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
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={openCookieSettings}
              className="zc-footer-cookie-btn"
            >
              Cookie Settings
            </button>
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
              href="/shop"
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
                    href={`/product/${product.slug}`}
                    className="cart-thumb"
                    onClick={() => setCartOpen(false)}
                  >
                    <Image src={product.image} alt={product.name} fill sizes="84px" />
                  </Link>
                  <div className="cart-line-info">
                    <Link
                      href={`/product/${product.slug}`}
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
                href="/cart"
                className="button button-outline checkout-cta-link"
                style={{ marginBottom: 10 }}
                onClick={() => setCartOpen(false)}
              >
                View Cart
              </Link>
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
