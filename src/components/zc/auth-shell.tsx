'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';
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

type FieldErrors = {
  fullName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
};

export default function AuthShell({
  mode,
  accountType = 'customer',
}: {
  mode: 'login' | 'register' | 'forgot';
  accountType?: 'customer' | 'business';
}) {
  const router = useRouter();
  const { refreshUser, showToast, country } = useStore();
  const isBusiness = accountType === 'business';
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCountry, setPhoneCountry] = useState(country || 'IN');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const liveMismatch =
    mode === 'register' && confirmPassword.length > 0 && password !== confirmPassword
      ? 'Passwords do not match.'
      : undefined;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setNotice('');
    setFieldErrors({});

    const cleanEmail = email.trim().toLowerCase();

    if (mode === 'register') {
      const nextErrors: FieldErrors = {};
      if (fullName.trim().length < 2) {
        nextErrors.fullName = 'Please enter your full name.';
      }
      if (isBusiness && companyName.trim().length < 2) {
        nextErrors.companyName = 'Please enter your company name.';
      }
      if (!isValidEmail(cleanEmail)) {
        nextErrors.email = 'Please enter a valid email address.';
      }
      const phoneCheck = validateInternationalPhone(getDialCode(phoneCountry), phone);
      if (!phoneCheck.ok) {
        nextErrors.phone = phoneCheck.error;
      }
      if (password.length < MIN_PASSWORD_LENGTH) {
        nextErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
      }
      if (!confirmPassword) {
        nextErrors.confirmPassword = 'Please confirm your password.';
      } else if (password !== confirmPassword) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }

      if (Object.keys(nextErrors).length > 0 || !phoneCheck.ok) {
        setFieldErrors(nextErrors);
        setError('Please review the highlighted fields and try again.');
        return;
      }

      if (!isSupabaseClientConfigured()) {
        setError('Authentication service is temporarily unavailable. Please try again later.');
        return;
      }

      setLoading(true);
      try {
        const supabase = createSupabaseBrowser();
        const { data, error: err } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(isBusiness ? '/business/dashboard' : '/account')}`,
            data: {
              full_name: fullName.trim(),
              phone: phoneCheck.e164,
              company_name: companyName.trim() || undefined,
              account_type: accountType,
            },
          },
        });
        if (err) throw err;
        setPassword('');
        setConfirmPassword('');
        if (data.session) {
          await fetch('/api/account/profile', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              full_name: fullName.trim(),
              phone: phoneCheck.e164,
            }),
          }).catch(() => {});
          await refreshUser();
          showToast('Account created');
          router.push(isBusiness ? '/business/dashboard' : '/account');
        } else {
          setNotice('Account created. Please check your email inbox to confirm your address before signing in.');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Request failed. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setFieldErrors({ email: 'Please enter a valid email address.' });
      return;
    }

    if (!isSupabaseClientConfigured()) {
      setError('Authentication service is temporarily unavailable. Please try again later.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowser();
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (err) throw err;
        await refreshUser();
        showToast('Signed in');
        const next = new URLSearchParams(window.location.search).get('next');
        if (next && next.startsWith('/') && !next.startsWith('//')) {
          router.push(next);
        } else {
          router.push(isBusiness ? '/business/dashboard' : '/account');
        }
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/account/settings?recovery=1')}`,
        });
        if (err) throw err;
        setNotice('Password reset instructions have been sent to your email address.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const title =
    mode === 'login'
      ? isBusiness
        ? 'Business Portal Sign In'
        : 'Welcome back.'
      : mode === 'register'
        ? isBusiness
          ? 'Register Business Account'
          : 'Create your account.'
        : 'Reset your password.';

  const subtitle =
    mode === 'login'
      ? isBusiness
        ? 'Access wholesale quotes, distributor status, and business enquiries.'
        : 'Sign in to track orders, manage addresses, and view your preferences.'
      : mode === 'register'
        ? isBusiness
          ? 'Create a trade account for wholesale, distribution, private label, or export enquiries.'
          : 'Create an account for faster checkout, order tracking, and saved addresses.'
        : 'Enter your email address and we will send you a secure password reset link.';

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="panel-card auth-card">
          <p className="eyebrow" style={{ marginBottom: 10 }}>
            <span />
            {isBusiness ? 'ZEROCAFF BUSINESS' : 'ZEROCAFF ACCOUNT'}
          </p>
          <h1 className="page-serif-title" style={{ fontSize: 34, marginBottom: 10 }}>
            {title}
          </h1>
          <p className="muted-copy" style={{ marginBottom: 24, lineHeight: 1.7 }}>
            {subtitle}
          </p>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {mode === 'register' && (
              <>
                <label className="form-field">
                  <span>Full Name *</span>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    autoComplete="name"
                    placeholder="Your full name"
                    aria-invalid={Boolean(fieldErrors.fullName)}
                  />
                  {fieldErrors.fullName && (
                    <small className="zc-field-error" role="alert">{fieldErrors.fullName}</small>
                  )}
                </label>

                {isBusiness && (
                  <label className="form-field">
                    <span>Company Name *</span>
                    <input
                      required
                      value={companyName}
                      onChange={(e) => {
                        setCompanyName(e.target.value);
                        if (fieldErrors.companyName) setFieldErrors((p) => ({ ...p, companyName: undefined }));
                      }}
                      placeholder="Your company name"
                      aria-invalid={Boolean(fieldErrors.companyName)}
                    />
                    {fieldErrors.companyName && (
                      <small className="zc-field-error" role="alert">{fieldErrors.companyName}</small>
                    )}
                  </label>
                )}
              </>
            )}

            <label className="form-field">
              <span>Email Address *</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && (
                <small className="zc-field-error" role="alert">{fieldErrors.email}</small>
              )}
            </label>

            {mode === 'register' && (
              <>
                <PhoneField
                  countryCode={phoneCountry}
                  onCountryCodeChange={setPhoneCountry}
                  phone={phone}
                  onPhoneChange={(val) => {
                    setPhone(val);
                    if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  error={fieldErrors.phone}
                />

                <div className="form-row-2">
                  <PasswordField
                    label="Password *"
                    name="password"
                    value={password}
                    onChange={(val) => {
                      setPassword(val);
                      if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                    }}
                    autoComplete="new-password"
                    placeholder="Min. 8 characters"
                    minLength={MIN_PASSWORD_LENGTH}
                    error={fieldErrors.password}
                  />
                  <PasswordField
                    label="Confirm Password *"
                    name="confirmPassword"
                    value={confirmPassword}
                    onChange={(val) => {
                      setConfirmPassword(val);
                      if (fieldErrors.confirmPassword) setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                    }}
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    minLength={MIN_PASSWORD_LENGTH}
                    error={fieldErrors.confirmPassword || liveMismatch}
                  />
                </div>
              </>
            )}

            {mode === 'login' && (
              <label className="form-field">
                <span>Password *</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </label>
            )}

            {error && <div className="inline-notice inline-notice-error" role="alert">{error}</div>}
            {notice && <div className="inline-notice inline-notice-ok" role="status">{notice}</div>}

            <button type="submit" className="button button-gold" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Send Reset Link'}
              <ArrowRight size={15} />
            </button>
          </form>

          <div className="zc-auth-links">
            {mode === 'login' && (
              <>
                <Link href="/forgot-password">Forgot password?</Link>
                <Link href={isBusiness ? '/business/register' : '/register'}>
                  Create {isBusiness ? 'business' : 'customer'} account
                </Link>
              </>
            )}
            {mode === 'register' && (
              <Link href={isBusiness ? '/business/login' : '/login'}>
                Already have an account? Sign in
              </Link>
            )}
            {mode === 'forgot' && (
              <Link href="/login">Back to sign in</Link>
            )}
          </div>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
