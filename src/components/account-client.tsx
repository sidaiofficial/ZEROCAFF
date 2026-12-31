'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { LogOut, MapPin, Package, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';
import { currencyOptions, formatMinorAmount, type CurrencyCode } from '@/lib/currency';
import { localeOptions } from '@/lib/i18n';
import { supportedCountries } from '@/lib/shipping';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';
import PasswordField from '@/components/zc/password-field';
import PhoneField from '@/components/zc/phone-field';
import { getDialCode } from '@/lib/dial-codes';
import {
  isValidEmail,
  MIN_PASSWORD_LENGTH,
  validateInternationalPhone,
} from '@/lib/validation';

type OrderSummary = {
  id: string;
  order_number: string;
  status: string;
  payment_method: string;
  payment_status: string;
  currency_code: CurrencyCode;
  total_minor: number;
  tracking_carrier: string;
  tracking_number: string;
  created_at: string;
};

type AddressRow = {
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
  is_default: boolean;
};

export default function AccountClient() {
  const { user, refreshUser, showToast, country } = useStore();
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'magic' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [phoneCountry, setPhoneCountry] = useState(country || 'IN');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [addresses, setAddresses] = useState<AddressRow[]>([]);
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    phone: '',
    preferred_locale: 'en',
    preferred_currency: 'INR',
  });
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    countryCode: 'IN',
    isDefault: true,
  });

  const configured = isSupabaseClientConfigured();

  useEffect(() => {
    if (!user) return;
    fetch('/api/account/orders')
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((j: { orders?: OrderSummary[] }) => setOrders(j.orders ?? []))
      .catch(() => {});
    fetch('/api/account/addresses')
      .then((r) => (r.ok ? r.json() : { addresses: [] }))
      .then((j: { addresses?: AddressRow[] }) => setAddresses(j.addresses ?? []))
      .catch(() => {});
    fetch('/api/account/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          j: {
            profile?: {
              full_name: string;
              phone: string;
              preferred_locale: string;
              preferred_currency: string;
            };
          } | null,
        ) => {
          if (j?.profile) setProfileForm(j.profile);
        },
      )
      .catch(() => {});
  }, [user]);

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured) return;
    setAuthErr('');
    setAuthMsg('');
    const cleanEmail = email.trim().toLowerCase();

    if (authMode === 'signup') {
      if (fullName.trim().length < 2) {
        setAuthErr('Please enter your full name.');
        return;
      }
      if (!isValidEmail(cleanEmail)) {
        setAuthErr('Please enter a valid email address.');
        return;
      }
      const phoneCheck = validateInternationalPhone(getDialCode(phoneCountry), phone);
      if (!phoneCheck.ok) {
        setAuthErr(phoneCheck.error);
        return;
      }
      if (password.length < MIN_PASSWORD_LENGTH) {
        setAuthErr(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
        return;
      }
      if (password !== confirmPassword) {
        setAuthErr('Passwords do not match.');
        return;
      }
    } else if (!isValidEmail(cleanEmail)) {
      setAuthErr('Please enter a valid email address.');
      return;
    }

    setAuthLoading(true);
    try {
      const supabase = createSupabaseBrowser();
      const origin = window.location.origin;

      if (authMode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        await refreshUser();
        showToast('Signed in successfully');
      } else if (authMode === 'signup') {
        const phoneCheck = validateInternationalPhone(getDialCode(phoneCountry), phone);
        if (!phoneCheck.ok) throw new Error(phoneCheck.error);
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: fullName.trim(), phone: phoneCheck.e164 },
            emailRedirectTo: `${origin}/auth/callback?next=/account`,
          },
        });
        if (error) throw error;
        setPassword('');
        setConfirmPassword('');
        if (data.session) {
          await fetch('/api/account/profile', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ full_name: fullName.trim(), phone: phoneCheck.e164 }),
          }).catch(() => {});
          await refreshUser();
          showToast('Account created');
        } else {
          setAuthMsg('Check your email to confirm your account before signing in.');
        }
      } else if (authMode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({
          email: cleanEmail,
          options: { emailRedirectTo: `${origin}/auth/callback?next=/account` },
        });
        if (error) throw error;
        setAuthMsg('Magic sign-in link sent. Check your inbox.');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${origin}/auth/callback?next=/account`,
        });
        if (error) throw error;
        setAuthMsg('Password reset link sent to your email.');
      }
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSignOut() {
    if (!configured) return;
    const supabase = createSupabaseBrowser();
    await supabase.auth.signOut();
    await refreshUser();
    setOrders([]);
    setAddresses([]);
    showToast('Signed out');
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const res = await fetch('/api/account/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      await refreshUser();
      showToast('Profile saved');
    }
  }

  async function handleAddAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(addrForm),
    });
    if (res.ok) {
      const json = (await res.json()) as { address: AddressRow };
      setAddresses((prev) => [json.address, ...prev.map((a) => (addrForm.isDefault ? { ...a, is_default: false } : a))]);
      setAddrForm({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', countryCode: 'IN', isDefault: false });
      showToast('Address saved');
    }
  }

  async function handleDeleteAddress(id: string) {
    const res = await fetch(`/api/account/addresses/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address removed');
    }
  }

  return (
    <main>
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <p className="eyebrow">
          <span />
          CUSTOMER PORTAL
        </p>
        <div className="account-header-row">
          <h1 className="page-serif-title" style={{ marginBottom: 0 }}>
            {user ? (
              <>
                Welcome back{user.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}.
              </>
            ) : (
              <>
                Your ZEROCAFF <em>account.</em>
              </>
            )}
          </h1>
          {user && (
            <div className="account-header-actions">
              {user.role === 'admin' && (
                <Link href="/admin" className="button button-gold">
                  <ShieldCheck size={15} /> Admin Dashboard
                </Link>
              )}
              <button type="button" className="button button-outline" onClick={handleSignOut}>
                <LogOut size={15} /> Sign out
              </button>
            </div>
          )}
        </div>

        {!user ? (
          <div className="panel-card auth-card">
            {!configured && (
              <div className="inline-notice inline-notice-warn" style={{ marginBottom: 20 }}>
                Sign-in and order tracking are temporarily unavailable while account services are being configured.
              </div>
            )}
            <div className="auth-tabs">
              {(['signin', 'signup', 'magic', 'reset'] as const).map((m) => (
                <button
                  type="button"
                  key={m}
                  className={authMode === m ? 'is-active' : ''}
                  onClick={() => {
                    setAuthMode(m);
                    setAuthErr('');
                    setAuthMsg('');
                  }}
                >
                  {m === 'signin' ? 'Sign in' : m === 'signup' ? 'Create account' : m === 'magic' ? 'Magic link' : 'Reset password'}
                </button>
              ))}
            </div>
            <form onSubmit={handleAuthSubmit} className="auth-form" noValidate>
              {authMode === 'signup' && (
                <label className="form-field">
                  <span>Full name *</span>
                  <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" />
                </label>
              )}
              <label className="form-field">
                <span>Email address *</span>
                <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </label>
              {authMode === 'signup' && (
                <>
                  <PhoneField
                    countryCode={phoneCountry}
                    onCountryCodeChange={setPhoneCountry}
                    phone={phone}
                    onPhoneChange={setPhone}
                  />
                  <div className="form-row-2">
                    <PasswordField
                      label="Password *"
                      name="password"
                      value={password}
                      onChange={setPassword}
                      autoComplete="new-password"
                      placeholder="Min. 8 characters"
                      minLength={MIN_PASSWORD_LENGTH}
                    />
                    <PasswordField
                      label="Confirm password *"
                      name="confirmPassword"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      minLength={MIN_PASSWORD_LENGTH}
                      error={
                        confirmPassword.length > 0 && password !== confirmPassword
                          ? 'Passwords do not match.'
                          : undefined
                      }
                    />
                  </div>
                </>
              )}
              {authMode === 'signin' && (
                <label className="form-field">
                  <span>Password</span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
              )}
              {authErr && <div className="inline-notice inline-notice-error">{authErr}</div>}
              {authMsg && <div className="inline-notice inline-notice-ok">{authMsg}</div>}
              <button type="submit" className="button button-dark" disabled={authLoading || !configured}>
                {authLoading ? 'Please wait...' : authMode === 'signin' ? 'Sign in' : authMode === 'signup' ? 'Create account' : authMode === 'magic' ? 'Send sign-in link' : 'Send reset link'}
              </button>
            </form>
          </div>
        ) : (
          <div className="account-body">
            <div className="dash-tabs">
              <button type="button" className={tab === 'orders' ? 'is-active' : ''} onClick={() => setTab('orders')}>
                <Package size={15} /> Orders ({orders.length})
              </button>
              <button type="button" className={tab === 'addresses' ? 'is-active' : ''} onClick={() => setTab('addresses')}>
                <MapPin size={15} /> Addresses ({addresses.length})
              </button>
              <button type="button" className={tab === 'profile' ? 'is-active' : ''} onClick={() => setTab('profile')}>
                <UserRound size={15} /> Profile
              </button>
            </div>

            {tab === 'orders' && (
              <div className="panel-card">
                {orders.length === 0 ? (
                  <div className="empty-state-inline">
                    <p>You have not placed any orders yet.</p>
                    <Link href="/#shop" className="button button-dark">
                      Explore collection
                    </Link>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Date</th>
                          <th>Status</th>
                          <th>Payment</th>
                          <th>Tracking</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id}>
                            <td>
                              <Link href={`/orders/confirmation?order=${order.id}`} className="inline-gold-link">
                                {order.order_number}
                              </Link>
                            </td>
                            <td>{new Date(order.created_at).toLocaleDateString()}</td>
                            <td>
                              <span className="status-badge">{order.status}</span>
                            </td>
                            <td>{order.payment_method.toUpperCase()}</td>
                            <td>{order.tracking_number ? `${order.tracking_carrier} · ${order.tracking_number}` : 'Pending'}</td>
                            <td>{formatMinorAmount(Number(order.total_minor), order.currency_code)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'addresses' && (
              <div className="two-col-panels">
                <div className="panel-card">
                  <h2>Saved addresses</h2>
                  {addresses.length === 0 ? (
                    <p className="muted-copy">No saved addresses yet.</p>
                  ) : (
                    <div className="addr-list">
                      {addresses.map((addr) => (
                        <div key={addr.id} className="addr-item">
                          <div>
                            <strong>
                              {addr.label} {addr.is_default && <span className="status-badge">Default</span>}
                            </strong>
                            <p>
                              {addr.full_name} · {addr.phone}
                              <br />
                              {addr.line1}
                              {addr.line2 ? `, ${addr.line2}` : ''}
                              <br />
                              {addr.city}, {addr.state} {addr.postal_code} ({addr.country_code})
                            </p>
                          </div>
                          <button type="button" className="icon-danger-btn" onClick={() => handleDeleteAddress(addr.id)} aria-label="Remove address">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <form className="panel-card" onSubmit={handleAddAddress}>
                  <h2>Add new address</h2>
                  <div className="form-row-2">
                    <label className="form-field"><span>Label</span><input required value={addrForm.label} onChange={(e) => setAddrForm((p) => ({ ...p, label: e.target.value }))} /></label>
                    <label className="form-field"><span>Full name</span><input required value={addrForm.fullName} onChange={(e) => setAddrForm((p) => ({ ...p, fullName: e.target.value }))} /></label>
                  </div>
                  <div className="form-row-2">
                    <label className="form-field"><span>Phone</span><input required value={addrForm.phone} onChange={(e) => setAddrForm((p) => ({ ...p, phone: e.target.value }))} /></label>
                    <label className="form-field">
                      <span>Country</span>
                      <select value={addrForm.countryCode} onChange={(e) => setAddrForm((p) => ({ ...p, countryCode: e.target.value }))}>
                        {supportedCountries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                      </select>
                    </label>
                  </div>
                  <label className="form-field"><span>Address line 1</span><input required value={addrForm.line1} onChange={(e) => setAddrForm((p) => ({ ...p, line1: e.target.value }))} /></label>
                  <div className="form-row-3">
                    <label className="form-field"><span>City</span><input required value={addrForm.city} onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))} /></label>
                    <label className="form-field"><span>State</span><input value={addrForm.state} onChange={(e) => setAddrForm((p) => ({ ...p, state: e.target.value }))} /></label>
                    <label className="form-field"><span>Postal</span><input required value={addrForm.postalCode} onChange={(e) => setAddrForm((p) => ({ ...p, postalCode: e.target.value }))} /></label>
                  </div>
                  <label className="consent-label" style={{ marginBottom: 18 }}>
                    <input type="checkbox" checked={addrForm.isDefault} onChange={(e) => setAddrForm((p) => ({ ...p, isDefault: e.target.checked }))} />
                    <span>Set as default shipping address</span>
                  </label>
                  <button type="submit" className="button button-dark">Save address</button>
                </form>
              </div>
            )}

            {tab === 'profile' && (
              <form className="panel-card" onSubmit={handleSaveProfile} style={{ maxWidth: 620 }}>
                <h2>Profile &amp; preferences</h2>
                <label className="form-field"><span>Email</span><input disabled value={user.email} /></label>
                <div className="form-row-2">
                  <label className="form-field"><span>Full name</span><input value={profileForm.full_name} onChange={(e) => setProfileForm((p) => ({ ...p, full_name: e.target.value }))} /></label>
                  <label className="form-field"><span>Phone</span><input value={profileForm.phone} onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))} /></label>
                </div>
                <div className="form-row-2">
                  <label className="form-field">
                    <span>Preferred language</span>
                    <select value={profileForm.preferred_locale} onChange={(e) => setProfileForm((p) => ({ ...p, preferred_locale: e.target.value }))}>
                      {localeOptions.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
                    </select>
                  </label>
                  <label className="form-field">
                    <span>Preferred currency</span>
                    <select value={profileForm.preferred_currency} onChange={(e) => setProfileForm((p) => ({ ...p, preferred_currency: e.target.value }))}>
                      {currencyOptions.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
                    </select>
                  </label>
                </div>
                <button type="submit" className="button button-dark">Save preferences</button>
              </form>
            )}
          </div>
        )}
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
