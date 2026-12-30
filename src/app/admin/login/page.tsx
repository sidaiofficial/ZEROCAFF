'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSignIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isSupabaseClientConfigured()) {
      setError('Supabase environment variables are not configured.');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const supabase = createSupabaseBrowser();
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
      if (signInErr) throw signInErr;

      // Check if TOTP 2FA challenge is required
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const totp = factors?.totp?.[0];
        if (totp) {
          setMfaFactorId(totp.id);
          setMessage('Enter the 6-digit code from your authenticator app.');
          setLoading(false);
          return;
        }
      }

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2fa(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!mfaFactorId) return;
    setLoading(true);
    setError('');
    try {
      const supabase = createSupabaseBrowser();
      const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
      if (chErr) throw chErr;
      const { error: verErr } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: totpCode.trim(),
      });
      if (verErr) throw verErr;
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="zc-login-screen">
      <div className="zc-login-card">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Image src="/images/zerocaff-logo.webp" alt="ZEROCAFF" width={64} height={64} style={{ borderRadius: 14, border: '1px solid rgba(229,183,82,0.45)', background: '#000', margin: '0 auto 12px', display: 'block' }} />
          <strong style={{ fontSize: 20, letterSpacing: 2.5, color: '#f7d67e', display: 'block' }}>ZEROCAFF</strong>
          <span style={{ fontSize: 10, letterSpacing: 2, color: '#a69d8b' }}>GLOBAL STORE ADMIN</span>
        </div>

        {!mfaFactorId ? (
          <form onSubmit={handleSignIn}>
            <div className="zc-field">
              <label>Admin Email</label>
              <input className="zc-input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@zerocaff.in" />
            </div>
            <div className="zc-field">
              <label>Password</label>
              <input className="zc-input" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="zc-field-error" style={{ marginBottom: 12 }}>{error}</p>}
            <button type="submit" className="zc-btn zc-btn-gold" style={{ width: '100%' }} disabled={loading}>
              <LockKeyhole size={15} /> {loading ? 'Signing in...' : 'Sign In to Admin'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify2fa}>
            <p style={{ fontSize: 12, color: '#d4cbb9', marginTop: 0 }}>{message}</p>
            <div className="zc-field">
              <label>6-Digit TOTP Code</label>
              <input className="zc-input" inputMode="numeric" maxLength={6} required value={totpCode} onChange={(e) => setTotpCode(e.target.value)} placeholder="123456" />
            </div>
            {error && <p className="zc-field-error" style={{ marginBottom: 12 }}>{error}</p>}
            <button type="submit" className="zc-btn zc-btn-gold" style={{ width: '100%' }} disabled={loading}>
              <ShieldCheck size={15} /> Verify 2FA &amp; Continue
            </button>
          </form>
        )}

        <div style={{ marginTop: 20, paddingTop: 14, borderTop: '1px solid rgba(229,183,82,0.16)', display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
          <Link href="/admin" className="zc-link-gold">← Preview Dashboard</Link>
          <Link href="/account" style={{ color: '#a69d8b' }}>Create Account</Link>
        </div>
      </div>
    </div>
  );
}
