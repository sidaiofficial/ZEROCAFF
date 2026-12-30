'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  Instagram,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react';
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
  const { t, user } = useStore();
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link className="brand-lockup footer-brand" href="/">
          <span className="brand-mark">
            <Image src="/images/zerocaff-logo.webp" alt="" width={48} height={48} />
          </span>
          <span className="brand-wordmark">
            ZEROCAFF<span>SAY NO TO CAFFEINE</span>
          </span>
        </Link>
        <p>{t.footerLine}</p>
        <div className="footer-links">
          <Link href="/#shop">{t.shop}</Link>
          <Link href="/#reel">{t.watch}</Link>
          <Link href="/#story">{t.story}</Link>
          <Link href="/account">{t.account}</Link>
          {user?.role === 'admin' && <Link href="/admin">{t.admin}</Link>}
          <Link href="/contact">{t.contact}</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/shipping">Shipping</Link>
          <Link href="/refunds">Returns</Link>
        </div>
      </div>
      <div className="announcement footer-shipping-bar">
        <span className="announcement-star">✳</span>
        {t.announcement}
        <span className="announcement-star">✳</span>
        <GlobalSelectorTrigger variant="footer" />
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ZEROCAFF. All rights reserved.</span>
        <span>
          MADE WITH INTENTION <span className="gold-dot" />
        </span>
        <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
          <Instagram size={18} />
        </a>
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
