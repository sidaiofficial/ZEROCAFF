'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Mail, MapPin } from 'lucide-react';
import { siteConfig } from '@/lib/site';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

export default function ContactPage() {
  const { locale, t } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get('subject');
    if (!preset) return;
    const timer = window.setTimeout(() => setSubject(preset.slice(0, 120)), 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('loading');
    setFeedback('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, orderNumber, message, locale }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not send message.');
      setState('success');
      setFeedback(data.message || 'Message received. We will reply shortly.');
      setName('');
      setEmail('');
      setSubject('');
      setOrderNumber('');
      setMessage('');
    } catch (err) {
      setState('error');
      setFeedback(err instanceof Error ? err.message : 'Could not send message.');
    }
  }

  return (
    <main>
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <p className="eyebrow">
          <span />
          CUSTOMER CARE
        </p>
        <h1 className="page-serif-title">{t.contactTitle}</h1>

        <div className="two-col-panels">
          <div className="panel-card">
            <h2>Direct support</h2>
            <p className="muted-copy" style={{ lineHeight: 1.9, marginBottom: 24 }}>
              Questions about an order, international shipping, wholesale enquiries, or ingredients? Reach out directly and our team will respond within 1–2 business days.
            </p>
            <div className="contact-detail">
              <Mail size={16} />
              <a href={`mailto:${siteConfig.supportEmail}`} className="inline-gold-link">
                {siteConfig.supportEmail}
              </a>
            </div>
            <div className="contact-detail">
              <MapPin size={16} />
              <span>{siteConfig.businessAddress}</span>
            </div>
            <div className="contact-links">
              <Link href="/shipping" className="text-link text-link-dark">Shipping info</Link>
              <Link href="/refunds" className="text-link text-link-dark">Returns policy</Link>
            </div>
          </div>

          <form className="panel-card" onSubmit={handleSubmit}>
            <h2>Send a message</h2>
            <div className="form-row-2">
              <label className="form-field"><span>Name *</span><input required value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label className="form-field"><span>Email *</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            </div>
            <div className="form-row-2">
              <label className="form-field"><span>Subject *</span><input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Order update, shipping, etc." /></label>
              <label className="form-field"><span>Order # (optional)</span><input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="ZC-20261229-..." /></label>
            </div>
            <label className="form-field"><span>Message *</span><textarea required minLength={10} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
            {feedback && (
              <div className={`inline-notice ${state === 'error' ? 'inline-notice-error' : 'inline-notice-ok'}`} style={{ marginBottom: 14 }}>
                {feedback}
              </div>
            )}
            <button type="submit" className="button button-dark" disabled={state === 'loading'}>
              {state === 'loading' ? t.sending : t.sendMessage}
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
