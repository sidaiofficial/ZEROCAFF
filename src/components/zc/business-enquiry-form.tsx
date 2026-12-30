'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { supportedCountries } from '@/lib/shipping';
import { useStore } from '@/components/store-context';

export type EnquiryType =
  | 'wholesale'
  | 'distributor'
  | 'partner'
  | 'private_label'
  | 'export'
  | 'quote'
  | 'regional_partner'
  | 'subscription';

export default function BusinessEnquiryForm({
  enquiryType,
  heading,
  subheading,
  defaultCountryCode,
  defaultProductInterest = '250g Coffee Pouch & 100g Coffee Jar',
  submitLabel = 'Submit Enquiry',
  hideCompany = false,
}: {
  enquiryType: EnquiryType;
  heading: string;
  subheading?: string;
  defaultCountryCode?: string;
  defaultProductInterest?: string;
  submitLabel?: string;
  hideCompany?: boolean;
}) {
  const { locale, country, user } = useStore();
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState(defaultCountryCode || country || 'IN');
  const [estimatedMonthlyUnits, setEstimatedMonthlyUnits] = useState('');
  const [productInterest, setProductInterest] = useState(defaultProductInterest);
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('loading');
    setFeedback('');
    try {
      const res = await fetch('/api/business/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType,
          companyName: hideCompany ? 'Customer Subscription' : companyName,
          contactName,
          email,
          phone,
          countryCode,
          estimatedMonthlyUnits: Number(estimatedMonthlyUnits || 0),
          productInterest,
          message,
          locale,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not submit enquiry.');
      setState('success');
      setFeedback(data.message || 'Thank you — our team will reply within 1–2 business days.');
      setCompanyName('');
      setPhone('');
      setEstimatedMonthlyUnits('');
      setMessage('');
    } catch (err) {
      setState('error');
      setFeedback(err instanceof Error ? err.message : 'Could not submit enquiry.');
    }
  }

  return (
    <form className="panel-card" onSubmit={handleSubmit}>
      <h2>{heading}</h2>
      {subheading && <p className="muted-copy" style={{ marginTop: -10, marginBottom: 22 }}>{subheading}</p>}

      <div className="form-row-2">
        {!hideCompany && (
          <label className="form-field">
            <span>Company / Organization *</span>
            <input
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Your company name"
            />
          </label>
        )}
        <label className="form-field">
          <span>Full Name *</span>
          <input
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Contact person"
          />
        </label>
      </div>

      <div className="form-row-2">
        <label className="form-field">
          <span>Email *</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
        </label>
        <label className="form-field">
          <span>Phone / WhatsApp</span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
          />
        </label>
      </div>

      <div className="form-row-2">
        <label className="form-field">
          <span>Country / Market *</span>
          <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
            {supportedCountries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} ({c.code})
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>{hideCompany ? 'Preferred Cadence' : 'Estimated Monthly Units'}</span>
          {hideCompany ? (
            <select value={productInterest} onChange={(e) => setProductInterest(e.target.value)}>
              <option>Every 2 weeks — 250g Pouch</option>
              <option>Monthly — 250g Pouch</option>
              <option>Monthly — 100g Jar</option>
              <option>Monthly — Pouch + Jar Duo</option>
              <option>Every 6 weeks — Pouch + Jar Duo</option>
            </select>
          ) : (
            <input
              type="number"
              min={0}
              value={estimatedMonthlyUnits}
              onChange={(e) => setEstimatedMonthlyUnits(e.target.value)}
              placeholder="e.g. 250"
            />
          )}
        </label>
      </div>

      {!hideCompany && (
        <label className="form-field">
          <span>Product Interest</span>
          <input
            value={productInterest}
            onChange={(e) => setProductInterest(e.target.value)}
            placeholder="250g Pouch, 100g Jar, Private Label..."
          />
        </label>
      )}

      <label className="form-field">
        <span>Details / Requirements *</span>
        <textarea
          required
          minLength={10}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your destination market, volume, packaging, or delivery timeline."
        />
      </label>

      {feedback && (
        <div
          className={`inline-notice ${state === 'error' ? 'inline-notice-error' : 'inline-notice-ok'}`}
          style={{ marginBottom: 14 }}
          role="status"
        >
          {feedback}
        </div>
      )}

      <button type="submit" className="button button-gold" disabled={state === 'loading'}>
        {state === 'loading' ? 'Submitting...' : submitLabel}
        <ArrowRight size={15} />
      </button>
    </form>
  );
}
