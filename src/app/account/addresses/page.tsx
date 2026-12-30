'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import AccountNav from '@/components/zc/account-nav';
import { supportedCountries } from '@/lib/shipping';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

type Address = {
  id: string;
  label: string;
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country_code: string;
};

export default function AccountAddressesPage() {
  const { user, showToast } = useStore();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', countryCode: 'IN', isDefault: true });

  useEffect(() => {
    if (!user) return;
    fetch('/api/account/addresses')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { addresses?: Address[] } | null) => setAddresses(j?.addresses ?? []));
  }, [user]);

  async function addAddress(e: FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const j = (await res.json()) as { address: Address };
      setAddresses((p) => [j.address, ...p]);
      setForm({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', countryCode: 'IN', isDefault: false });
      showToast('Address saved');
    }
  }

  async function removeAddress(id: string) {
    const res = await fetch(`/api/account/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) setAddresses((p) => p.filter((a) => a.id !== id));
  }

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="zc-acct-layout">
          <AccountNav />
          <div className="panel-card">
            <h1 className="page-serif-title" style={{ fontSize: 32, marginBottom: 20 }}>Saved Addresses</h1>
            {!user ? (
              <div className="empty-state-inline">
                <p className="muted-copy">Sign in to manage shipping addresses.</p>
                <Link href="/login?next=/account/addresses" className="button button-gold">Sign In</Link>
              </div>
            ) : (
              <div className="two-col-panels">
                <div className="addr-list">
                  {addresses.length === 0 ? (
                    <p className="muted-copy">No saved addresses yet.</p>
                  ) : (
                    addresses.map((a) => (
                      <div key={a.id} className="addr-item">
                        <div>
                          <strong>{a.label} — {a.full_name}</strong>
                          <p>{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.state} {a.postal_code} ({a.country_code})</p>
                        </div>
                        <button type="button" className="icon-danger-btn" onClick={() => void removeAddress(a.id)} aria-label="Delete address"><Trash2 size={14} /></button>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={addAddress}>
                  <h2 style={{ fontSize: 20 }}>Add New Address</h2>
                  <div className="form-row-2">
                    <label className="form-field"><span>Label</span><input value={form.label} onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))} /></label>
                    <label className="form-field"><span>Full Name *</span><input required value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} /></label>
                  </div>
                  <div className="form-row-2">
                    <label className="form-field"><span>Phone *</span><input required value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} /></label>
                    <label className="form-field"><span>Country *</span><select value={form.countryCode} onChange={(e) => setForm((p) => ({ ...p, countryCode: e.target.value }))}>{supportedCountries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
                  </div>
                  <label className="form-field"><span>Street Address *</span><input required value={form.line1} onChange={(e) => setForm((p) => ({ ...p, line1: e.target.value }))} /></label>
                  <div className="form-row-3">
                    <label className="form-field"><span>City *</span><input required value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} /></label>
                    <label className="form-field"><span>State</span><input value={form.state} onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))} /></label>
                    <label className="form-field"><span>Postal *</span><input required value={form.postalCode} onChange={(e) => setForm((p) => ({ ...p, postalCode: e.target.value }))} /></label>
                  </div>
                  <button type="submit" className="button button-gold">Save Address</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
