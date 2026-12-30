'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import AccountNav from '@/components/zc/account-nav';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

export default function AccountProfilePage() {
  const { user, refreshUser, showToast } = useStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetch('/api/account/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { profile?: { full_name?: string; phone?: string } } | null) => {
        if (j?.profile) {
          setFullName(j.profile.full_name || '');
          setPhone(j.profile.phone || '');
        }
      })
      .catch(() => {});
  }, [user]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, phone }),
      });
      if (res.ok) {
        await refreshUser();
        showToast('Profile updated');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="zc-acct-layout">
          <AccountNav />
          <div className="panel-card">
            <h1 className="page-serif-title" style={{ fontSize: 32, marginBottom: 20 }}>My Profile</h1>
            {!user ? (
              <div className="empty-state-inline">
                <p className="muted-copy">Please sign in to view and edit your profile.</p>
                <Link href="/login?next=/account/profile" className="button button-gold">Sign In</Link>
              </div>
            ) : (
              <form onSubmit={save} style={{ maxWidth: 520 }}>
                <label className="form-field"><span>Email Address</span><input disabled value={user.email} /></label>
                <label className="form-field"><span>Full Name</span><input value={fullName} onChange={(e) => setFullName(e.target.value)} /></label>
                <label className="form-field"><span>Phone Number</span><input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
                <button type="submit" className="button button-gold" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</button>
              </form>
            )}
          </div>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
