'use client';

import Link from 'next/link';
import { useState } from 'react';
import AccountNav from '@/components/zc/account-nav';
import { currencyOptions, type CurrencyCode } from '@/lib/currency';
import { localeOptions, type LocaleCode } from '@/lib/i18n';
import { supportedCountries } from '@/lib/shipping';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

export default function AccountSettingsPage() {
  const { user, locale, currency, country, applyGlobalPreferences, showToast } = useStore();
  const [nextLocale, setNextLocale] = useState<LocaleCode>(locale);
  const [nextCurrency, setNextCurrency] = useState<CurrencyCode>(currency);
  const [nextCountry, setNextCountry] = useState(country);
  const [resetMsg, setResetMsg] = useState('');

  async function sendReset() {
    if (!user?.email || !isSupabaseClientConfigured()) return;
    const supabase = createSupabaseBrowser();
    const { error } = await supabase.auth.resetPasswordForEmail(user.email);
    setResetMsg(error ? error.message : 'Password reset link sent to your email.');
  }

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="zc-acct-layout">
          <AccountNav />
          <div className="panel-card">
            <h1 className="page-serif-title" style={{ fontSize: 32, marginBottom: 20 }}>Account Settings</h1>
            {!user ? (
              <div className="empty-state-inline">
                <p className="muted-copy">Sign in to manage preferences and security.</p>
                <Link href="/login?next=/account/settings" className="button button-gold">Sign In</Link>
              </div>
            ) : (
              <div style={{ maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div className="form-section">
                  <h2 style={{ fontSize: 20 }}>Regional Preferences</h2>
                  <label className="form-field"><span>Country</span><select value={nextCountry} onChange={(e) => setNextCountry(e.target.value)}>{supportedCountries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
                  <label className="form-field"><span>Language</span><select value={nextLocale} onChange={(e) => setNextLocale(e.target.value as LocaleCode)}>{localeOptions.map((l) => <option key={l.code} value={l.code}>{l.native} ({l.label})</option>)}</select></label>
                  <label className="form-field"><span>Currency</span><select value={nextCurrency} onChange={(e) => setNextCurrency(e.target.value as CurrencyCode)}>{currencyOptions.map((c) => <option key={c.code} value={c.code}>{c.code} — {c.symbol}</option>)}</select></label>
                  <button type="button" className="button button-gold" onClick={() => { applyGlobalPreferences({ country: nextCountry, locale: nextLocale, currency: nextCurrency }); showToast('Preferences saved'); }}>
                    Save Preferences
                  </button>
                </div>
                <div>
                  <h2 style={{ fontSize: 20 }}>Security</h2>
                  <p className="muted-copy" style={{ marginBottom: 12 }}>Send a password reset email to <strong>{user.email}</strong>.</p>
                  <button type="button" className="button button-outline" onClick={sendReset}>Send Password Reset Email</button>
                  {resetMsg && <div className="inline-notice inline-notice-ok">{resetMsg}</div>}
                </div>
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
