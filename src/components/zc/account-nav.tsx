'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Repeat,
  Settings,
  Star,
  UserRound,
} from 'lucide-react';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';
import { useStore } from '@/components/store-context';

const ACCOUNT_LINKS = [
  { href: '/account', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/account/profile', label: 'My Profile', icon: UserRound },
  { href: '/account/orders', label: 'My Orders', icon: Package },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/reviews', label: 'My Reviews', icon: Star },
  { href: '/account/subscriptions', label: 'Subscriptions', icon: Repeat },
  { href: '/account/settings', label: 'Settings', icon: Settings },
];

export default function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, refreshUser, showToast } = useStore();

  async function handleLogout() {
    if (isSupabaseClientConfigured()) {
      const supabase = createSupabaseBrowser();
      await supabase.auth.signOut();
    }
    await refreshUser();
    showToast('Signed out');
    router.push('/');
  }

  return (
    <aside className="zc-acct-nav" aria-label="Account navigation">
      <div className="zc-acct-nav-head">
        <p className="eyebrow" style={{ marginBottom: 6 }}>
          <span />
          MY ACCOUNT
        </p>
        <strong>{user?.fullName || user?.email?.split('@')[0] || 'Customer'}</strong>
        <small>{user?.email || ''}</small>
      </div>
      <nav>
        {ACCOUNT_LINKS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/account'
              ? pathname === '/account'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`zc-acct-link ${active ? 'is-active' : ''}`}
            >
              <Icon size={15} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      {user && (
        <button type="button" className="zc-acct-signout" onClick={handleLogout}>
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      )}
    </aside>
  );
}
