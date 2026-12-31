'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import AccountNav from '@/components/zc/account-nav';
import PasswordField from '@/components/zc/password-field';
import { currencyOptions, type CurrencyCode } from '@/lib/currency';
import { localeOptions, type LocaleCode } from '@/lib/i18n';
import { supportedCountries } from '@/lib/shipping';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '@/lib/validation';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

export default function AccountSettingsPage() {
  const { user, locale, currency, country, applyGlobalPreferences, showToast } = useStore();
  const [nextLocale, setNextLocale] = useState<LocaleCode>(locale);
  const [nextCurrency, setNextCurrency] = useState<CurrencyCode>(currency);
  const [nextCountry, setNextCountry] = useState(country);

  const [newEmail, setNewEmail] = useState('');
  const [emailMsg, setEmailMsg] = useState('');
  const [emailErr, setEmailErr] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [reauthCode, setReauthCode] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const [resetMsg, setResetMsg] = useState('');
  const [resetErr, setResetErr] = useState('');

  async function sendReset() {
    setResetMsg('');
    setResetErr('');
    if (!user?.email || !isSupabaseClientConfigured()) return;
    const supabase = createSupabaseBrowser();
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/account/settings?recovery=1')}`,
    });
    if (error) setResetErr(error.message);
    else setResetMsg('Password reset link sent to your email.');
  }

  async function sendReauthCode() {
    setPwMsg('');
    setPwErr('');
    if (!isSupabaseClientConfigured()) return;
    const supabase = createSupabaseBrowser();
    const { error } = await supabase.auth.reauthenticate();
    if (error) setPwErr(error.message);
    else setPwMsg('A one-time verification code has been sent to your email.');
  }

  async function handleChangePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setPwErr(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr('Passwords do not match.');
      return;
    }
    if (!isSupabaseClientConfigured()) return;

    const supabase = createSupabaseBrowser();
    const payload: { password: string; nonce?: string } = { password: newPassword };
    if (reauthCode.trim()) payload.nonce = reauthCode.trim();

    const { error } = await supabase.auth.updateUser(payload);
    if (error) {
      setPwErr(error.message);
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setReauthCode('');
    setPwMsg('Password updated successfully.');
    showToast('Password updated');
  }

  async function handleChangeEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEmailMsg('');
    setEmailErr('');
    const cleaned = newEmail.trim().toLowerCase();
    if (!isValidEmail(cleaned)) {
      setEmailErr('Please enter a valid new email address.');
      return;
    }
    if (!isSupabaseClientConfigured()) return;

    const supabase = createSupabaseBrowser();
    const { error } = await supabase.auth.updateUser(
      { email: cleaned },
      { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/account/settings')}` },
    );
    if (error) {
      setEmailErr(error.message);
      return;
    }
    setNewEmail('');
    setEmailMsg('Confirmation links sent. Please verify both your current and new email addresses.');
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
              <div style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 30 }}>
                <div className="form-section">
                  <h2 style={{ fontSize: 20 }}>Regional Preferences</h2>
                  <label className="form-field"><span>Country</span><select value={nextCountry} onChange={(e) => setNextCountry(e.target.value)}>{supportedCountries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
                  <label className="form-field"><span>Language</span><select value={nextLocale} onChange={(e) => setNextLocale(e.target.value as LocaleCode)}>{localeOptions.map((l) => <option key={l.code} value={l.code}>{l.native} ({l.label})</option>)}</select></label>
                  <label className="form-field"><span>Currency</span><select value={nextCurrency} onChange={(e) => setNextCurrency(e.target.value as CurrencyCode)}>{currencyOptions.map((c) => <option key={c.code} value={c.code}>{c.code} — {c.symbol}</option>)}</select></label>
                  <button type="button" className="button button-gold" onClick={() => { applyGlobalPreferences({ country: nextCountry, locale: nextLocale, currency: nextCurrency }); showToast('Preferences saved'); }}>
                    Save Preferences
                  </button>
                </div>

                <form onSubmit={handleChangeEmail} className="form-section" noValidate>
                  <h2 style={{ fontSize: 20 }}>Change Email Address</h2>
                  <p className="muted-copy" style={{ marginTop: -4, marginBottom: 12 }}>Current email: <strong>{user.email}</strong></p>
                  <label className="form-field">
                    <span>New Email Address</span>
                    <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="new-email@example.com" />
                  </label>
                  {emailErr && <div className="inline-notice inline-notice-error" style={{ marginBottom: 10 }}>{emailErr}</div>}
                  {emailMsg && <div className="inline-notice inline-notice-ok" style={{ marginBottom: 10 }}>{emailMsg}</div>}
                  <button type="submit" className="button button-outline">Request Email Change</button>
                </form>

                <form onSubmit={handleChangePassword} className="form-section" noValidate>
                  <h2 style={{ fontSize: 20 }}>Update Password</h2>
                  <div className="form-row-2">
                    <PasswordField
                      label="New Password *"
                      value={newPassword}
                      onChange={setNewPassword}
                      autoComplete="new-password"
                      placeholder="Min. 8 characters"
                    />
                    <PasswordField
                      label="Confirm Password *"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      error={confirmPassword.length > 0 && newPassword !== confirmPassword ? 'Passwords do not match.' : undefined}
                    />
                  </div>
                  <label className="form-field">
                    <span>Verification Code (if reauthentication is required)</span>
                    <input
                      inputMode="numeric"
                      value={reauthCode}
                      onChange={(e) => setReauthCode(e.target.value.replace(/[^\d]/g, '').slice(0, 8))}
                      placeholder="6-digit code from email"
                    />
                  </label>
                  {pwErr && <div className="inline-notice inline-notice-error" style={{ marginBottom: 10 }}>{pwErr}</div>}
                  {pwMsg && <div className="inline-notice inline-notice-ok" style={{ marginBottom: 10 }}>{pwMsg}</div>}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button type="submit" className="button button-gold">Update Password</button>
                    <button type="button" className="button button-outline" onClick={sendReauthCode}>Send Verification Code</button>
                  </div>
                </form>

                <div>
                  <h2 style={{ fontSize: 20 }}>Password Recovery Link</h2>
                  <p className="muted-copy" style={{ marginBottom: 12 }}>Send a password reset email to <strong>{user.email}</strong>.</p>
                  <button type="button" className="button button-outline" onClick={sendReset}>Send Password Reset Email</button>
                  {resetErr && <div className="inline-notice inline-notice-error" style={{ marginTop: 10 }}>{resetErr}</div>}
                  {resetMsg && <div className="inline-notice inline-notice-ok" style={{ marginTop: 10 }}>{resetMsg}</div>}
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
