'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState, type ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Boxes,
  ChevronDown,
  CreditCard,
  Crown,
  ExternalLink,
  Globe2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS, type AdminNavItem } from '@/lib/admin/nav';
import type { AdminCurrency, AdminLocale } from '@/lib/admin/types';
import { currencyOptions } from '@/lib/currency';
import { localeOptions } from '@/lib/i18n';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';
import { useAdmin } from '@/components/admin/admin-context';

function NavIcon({ iconKey }: { iconKey: AdminNavItem['iconKey'] }) {
  const props = { size: 17, strokeWidth: 1.85 };
  switch (iconKey) {
    case 'dashboard': return <LayoutDashboard {...props} />;
    case 'products': return <Package {...props} />;
    case 'orders': return <ShoppingCart {...props} />;
    case 'inventory': return <Boxes {...props} />;
    case 'customers': return <Users {...props} />;
    case 'markets': return <Globe2 {...props} />;
    case 'shipping': return <Truck {...props} />;
    case 'payments': return <CreditCard {...props} />;
    case 'coupons': return <Tag {...props} />;
    case 'blogs': return <BookOpen {...props} />;
    case 'support': return <MessageSquareHeart {...props} />;
    case 'analytics': return <BarChart3 {...props} />;
  }
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    meta,
    currency,
    setCurrency,
    locale,
    setLocale,
    searchOpen,
    setSearchOpen,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
    orders,
    products,
    customers,
    tickets,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    notify,
  } = useAdmin();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const badges = useMemo(
    () => ({
      pendingOrders: orders.filter((o) => o.status === 'pending' || o.status === 'processing').length,
      lowStock: products.filter((p) => p.stock <= p.lowStockThreshold).length,
      openTickets: tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length,
    }),
    [orders, products, tickets],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const pages = ADMIN_NAV_ITEMS.filter(
      (i) => !q || i.label.toLowerCase().includes(q),
    ).slice(0, 6);
    const matchingOrders = q
      ? orders.filter(
          (o) =>
            o.orderNumber.toLowerCase().includes(q) ||
            o.customerName.toLowerCase().includes(q) ||
            o.customerEmail.toLowerCase().includes(q),
        ).slice(0, 4)
      : [];
    const matchingProducts = q
      ? products.filter(
          (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
        ).slice(0, 4)
      : [];
    const matchingCustomers = q
      ? customers.filter(
          (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q),
        ).slice(0, 4)
      : [];
    return { pages, matchingOrders, matchingProducts, matchingCustomers };
  }, [searchQuery, orders, products, customers]);

  if (pathname === '/admin/login') {
    return <div className="zc-admin-root">{children}</div>;
  }

  if (!meta.isAuthenticated || !meta.isAdmin) {
    return (
      <div className="zc-admin-root">
        <div className="zc-login-screen">
          <div className="zc-login-card" style={{ textAlign: 'center' }}>
            <Image
              src="/images/zerocaff-logo.webp"
              alt="ZEROCAFF"
              width={56}
              height={56}
              style={{
                borderRadius: 12,
                border: '1px solid rgba(201,168,73,0.4)',
                background: '#000',
                margin: '0 auto 14px',
                display: 'block',
              }}
            />
            <strong style={{ fontSize: 18, letterSpacing: 2, color: '#c9a849', display: 'block', marginBottom: 8 }}>
              {meta.isAuthenticated ? 'Access Denied' : 'Admin Sign In Required'}
            </strong>
            <p style={{ fontSize: 12.5, color: '#b1ada4', lineHeight: 1.65, margin: '0 0 20px' }}>
              {meta.isAuthenticated
                ? 'Your current account does not have administrator permissions to access the ZEROCAFF Admin Console.'
                : 'Please sign in with an authorized administrator account to manage the ZEROCAFF store.'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link href="/admin/login" className="zc-btn zc-btn-gold" style={{ justifyContent: 'center' }}>
                Go to Admin Sign In
              </Link>
              <Link href="/" style={{ fontSize: 12, color: '#a69d8b' }}>
                ← Back to Store
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  async function handleLogout() {
    if (isSupabaseClientConfigured() && meta.isAuthenticated) {
      const supabase = createSupabaseBrowser();
      await supabase.auth.signOut();
    }
    notify('Signed out', 'info');
    router.push('/admin/login');
  }

  return (
    <div className="zc-admin-root">
      {mobileNavOpen && (
        <div
          className="zc-sidebar-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`zc-sidebar ${sidebarCollapsed ? 'is-collapsed' : ''} ${mobileNavOpen ? 'is-mobile-open' : ''}`}
        aria-label="Admin navigation"
      >
        <Link href="/admin" className="zc-sidebar-brand" onClick={() => setMobileNavOpen(false)}>
          <Image src="/images/zerocaff-logo.webp" alt="ZEROCAFF logo" width={44} height={44} priority />
          <div className="zc-sidebar-wordmark">
            <strong>ZEROCAFF</strong>
            <span>SAY NO TO CAFFEINE</span>
          </div>
        </Link>

        <nav className="zc-sidebar-nav">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);
            const badgeCount = item.badgeKey ? badges[item.badgeKey] : 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`zc-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => setMobileNavOpen(false)}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <NavIcon iconKey={item.iconKey} />
                <span className="zc-nav-label">{item.label}</span>
                {badgeCount > 0 && <span className="zc-nav-badge">{badgeCount}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="zc-sidebar-footer">
          <div className="zc-sidebar-crown-card">
            <div className="zc-crown-icon">
              <Crown size={18} />
            </div>
            <div>
              <strong>ZEROCAFF</strong>
              <span>Global Store Admin</span>
            </div>
          </div>
          <div className="zc-sidebar-profile">
            <div className="zc-avatar">{meta.userInitials}</div>
            <div>
              <strong>{meta.userName}</strong>
              <span>{meta.userRole}</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="zc-main">
        <header className="zc-topbar">
          <div className="zc-topbar-left">
            <button
              type="button"
              className="zc-icon-btn zc-mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <button
              type="button"
              className="zc-icon-btn zc-collapse-btn"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label="Toggle sidebar width"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
            <button
              type="button"
              className="zc-search-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label="Open global search"
            >
              <Search size={16} />
              <span>Search anything...</span>
              <kbd>Ctrl + K</kbd>
            </button>
          </div>

          <div className="zc-topbar-right">
            <select
              className="zc-top-select zc-hide-sm"
              value={locale}
              onChange={(e) => setLocale(e.target.value as AdminLocale)}
              aria-label="Language"
            >
              {localeOptions.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>

            <select
              className="zc-top-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as AdminCurrency)}
              aria-label="Display currency"
            >
              {currencyOptions.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>

            <div className="zc-dropdown-wrap">
              <button
                type="button"
                className="zc-icon-btn"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unreadCount > 0 && <span className="zc-bell-dot">{unreadCount}</span>}
              </button>
              {notifOpen && (
                <div className="zc-dropdown">
                  <div className="zc-dropdown-head">
                    <span>Notifications ({unreadCount})</span>
                    <button
                      type="button"
                      className="zc-link-gold"
                      style={{ background: 'none', border: 0, cursor: 'pointer' }}
                      onClick={markAllNotificationsRead}
                    >
                      Mark all read
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p style={{ fontSize: 11.5, color: '#a69d8b', padding: '12px 8px', margin: 0 }}>
                      No live alerts right now.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <Link
                        key={n.id}
                        href={n.href}
                        className="zc-notif-item"
                        onClick={() => setNotifOpen(false)}
                      >
                        <strong>{n.title}</strong>
                        <span>{n.body} · {n.at}</span>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="zc-dropdown-wrap">
              <button
                type="button"
                className="zc-profile-trigger"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
              >
                <span className="zc-avatar" style={{ width: 29, height: 29, fontSize: 11 }}>
                  {meta.userInitials}
                </span>
                <span className="zc-hide-sm">{meta.userName}</span>
                <ChevronDown size={14} className="zc-hide-sm" />
              </button>
              {profileOpen && (
                <div className="zc-dropdown" style={{ width: 220 }}>
                  <div className="zc-dropdown-head">
                    <span style={{ fontSize: 11, color: '#bdb4a1' }}>{meta.userEmail}</span>
                  </div>
                  <Link href="/admin/login" className="zc-dropdown-link" onClick={() => setProfileOpen(false)}>
                    <ShieldCheck size={14} /> Auth &amp; 2FA Setup
                  </Link>
                  <Link href="/" className="zc-dropdown-link" onClick={() => setProfileOpen(false)}>
                    <ExternalLink size={14} /> Open Storefront
                  </Link>
                  <button type="button" className="zc-dropdown-link" onClick={handleLogout} style={{ color: '#fca5a5' }}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {meta.mode !== 'live' && (
          <div className="zc-mode-banner">
            <span>
              {meta.schemaMissingTables
                ? 'Database Setup Incomplete — Complete database migrations to connect live store data.'
                : 'Admin Sign-In Required — Sign in with an admin account to view and manage live store data.'}
            </span>
            <Link href="/admin/login" className="zc-link-gold">
              Admin Sign In →
            </Link>
          </div>
        )}

        <main className="zc-content">{children}</main>
      </div>

      {searchOpen && (
        <div
          className="zc-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="zc-modal" role="dialog" aria-label="Global search">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <Search size={18} color="#e5b752" />
              <input
                autoFocus
                className="zc-input"
                placeholder="Jump to module, order #, product SKU, or customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="button" className="zc-icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search">
                <X size={16} />
              </button>
            </div>

            <div className="zc-stack-list">
              <div style={{ fontSize: 10, letterSpacing: 1.5, color: '#a69d8b', textTransform: 'uppercase' }}>
                Modules
              </div>
              {searchResults.pages.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="zc-quick-btn"
                  onClick={() => setSearchOpen(false)}
                >
                  <NavIcon iconKey={p.iconKey} />
                  <span>{p.label}</span>
                </Link>
              ))}

              {searchResults.matchingOrders.length > 0 && (
                <>
                  <div style={{ fontSize: 10, letterSpacing: 1.5, color: '#a69d8b', textTransform: 'uppercase', marginTop: 8 }}>
                    Orders
                  </div>
                  {searchResults.matchingOrders.map((o) => (
                    <Link key={o.id} href={`/admin/orders/${o.id}`} className="zc-quick-btn" onClick={() => setSearchOpen(false)}>
                      <ShoppingCart size={15} />
                      <span>{o.orderNumber} — {o.customerName}</span>
                    </Link>
                  ))}
                </>
              )}

              {searchResults.matchingProducts.length > 0 && (
                <>
                  <div style={{ fontSize: 10, letterSpacing: 1.5, color: '#a69d8b', textTransform: 'uppercase', marginTop: 8 }}>
                    Products
                  </div>
                  {searchResults.matchingProducts.map((p) => (
                    <Link key={p.id} href="/admin/products" className="zc-quick-btn" onClick={() => setSearchOpen(false)}>
                      <Package size={15} />
                      <span>{p.name} ({p.sku})</span>
                    </Link>
                  ))}
                </>
              )}

              {searchResults.matchingCustomers.length > 0 && (
                <>
                  <div style={{ fontSize: 10, letterSpacing: 1.5, color: '#a69d8b', textTransform: 'uppercase', marginTop: 8 }}>
                    Customers
                  </div>
                  {searchResults.matchingCustomers.map((c) => (
                    <Link key={c.id} href="/admin/customers" className="zc-quick-btn" onClick={() => setSearchOpen(false)}>
                      <Users size={15} />
                      <span>{c.name} — {c.email}</span>
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
