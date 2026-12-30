'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { formatMinorAmount, type CurrencyCode } from '@/lib/currency';
import { getCountryMeta, supportedCountries } from '@/lib/shipping';
import { getWorldSelectorCountry } from '@/lib/world-selector';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

type SavedAddress = {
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

type QuoteResponse = {
  quote: {
    items: Array<{
      slug: string;
      name: string;
      quantity: number;
      lineTotalMinor: number;
      image: string;
    }>;
    currencyCode: CurrencyCode;
    fxIsLive: boolean;
    shippingEstimate: string;
    qualifiesFreeShipping: boolean;
    subtotalMinor: number;
    shippingMinor: number;
    taxMinor: number;
    totalMinor: number;
    taxLabel: string;
    codEligible: boolean;
    zone: { name: string; duties_note: string };
  };
  paymentsReady: { razorpay: boolean; database: boolean };
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, currency, locale, country: activeCountry, user, clearCart, hydrated, t } = useStore();

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const activeCountrySupported = Boolean(getCountryMeta(activeCountry));
  const activeWorldCountry = getWorldSelectorCountry(activeCountry);
  const [countryCode, setCountryCode] = useState(activeCountrySupported ? activeCountry : 'IN');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  const [quoteData, setQuoteData] = useState<QuoteResponse | null>(null);
  const [quoteError, setQuoteError] = useState('');
  const [quoting, setQuoting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Pre-fill signed-in user email & saved addresses
  useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      setEmail((prev) => prev || user.email);
      setFullName((prev) => prev || user.fullName);
    }, 0);

    fetch('/api/account/addresses')
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { addresses?: SavedAddress[] } | null) => {
        if (!json?.addresses?.length) return;
        setSavedAddresses(json.addresses);
        const def = json.addresses.find((a) => a.is_default) ?? json.addresses[0];
        if (def) {
          setFullName((prev) => prev || def.full_name);
          setPhone((prev) => prev || def.phone);
          setLine1((prev) => prev || def.line1);
          setLine2((prev) => prev || def.line2);
          setCity((prev) => prev || def.city);
          setStateName((prev) => prev || def.state);
          setPostalCode((prev) => prev || def.postal_code);
          setCountryCode(def.country_code || 'IN');
        }
      })
      .catch(() => {});

    return () => window.clearTimeout(timer);
  }, [user]);

  // Fetch authoritative server quote whenever cart, country, or currency changes
  useEffect(() => {
    if (!hydrated || cartItems.length === 0) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setQuoting(true);
      setQuoteError('');
      try {
        const res = await fetch('/api/checkout/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: cartItems.map((l) => ({ slug: l.product.slug, quantity: l.quantity })),
            countryCode,
            currencyCode: currency,
          }),
        });
        const data = (await res.json()) as QuoteResponse & { error?: string };
        if (cancelled) return;
        if (!res.ok) {
          setQuoteError(data.error || 'Could not calculate shipping.');
          setQuoteData(null);
        } else {
          setQuoteData(data);
          if (!data.quote.codEligible && paymentMethod === 'cod') {
            setPaymentMethod('razorpay');
          }
        }
      } catch {
        if (!cancelled) setQuoteError('Could not calculate live quote.');
      } finally {
        if (!cancelled) setQuoting(false);
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hydrated, cartItems, countryCode, currency, paymentMethod]);

  function applySavedAddress(addr: SavedAddress) {
    setFullName(addr.full_name);
    setPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2);
    setCity(addr.city);
    setStateName(addr.state);
    setPostalCode(addr.postal_code);
    setCountryCode(addr.country_code);
  }

  async function handleCheckoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          locale,
          currencyCode: currency,
          paymentMethod,
          notes,
          address: {
            fullName,
            phone,
            line1,
            line2,
            city,
            state: stateName,
            postalCode,
            countryCode,
          },
          items: cartItems.map((l) => ({ slug: l.product.slug, quantity: l.quantity })),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        paymentMethod?: 'cod' | 'razorpay';
        orderId?: string;
        orderNumber?: string;
        receiptToken?: string;
        razorpay?: {
          keyId: string;
          orderId: string;
          amount: number;
          currency: string;
          prefill: { name: string; email: string; contact: string };
        };
      };

      if (!res.ok || !data.orderId) {
        throw new Error(data.error || 'Could not place order.');
      }

      if (data.paymentMethod === 'cod') {
        clearCart();
        router.push(
          `/orders/confirmation?order=${encodeURIComponent(data.orderId)}&receipt=${encodeURIComponent(data.receiptToken || '')}`,
        );
        return;
      }

      if (!data.razorpay) {
        throw new Error('Payment gateway session was not returned.');
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout script. Please check your connection.');
      }

      const rzp = new window.Razorpay({
        key: data.razorpay.keyId,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency,
        name: 'ZEROCAFF',
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpay.orderId,
        prefill: data.razorpay.prefill,
        theme: { color: '#171512' },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/checkout/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: data.orderId,
              razorpayOrderId: resp.razorpay_order_id,
              razorpayPaymentId: resp.razorpay_payment_id,
              razorpaySignature: resp.razorpay_signature,
            }),
          });
          const verifyJson = (await verifyRes.json()) as { error?: string };
          if (!verifyRes.ok) {
            setSubmitError(
              verifyJson.error ||
                'Payment received, awaiting confirmation. Check your email or contact support.',
            );
            setSubmitting(false);
            return;
          }
          clearCart();
          router.push(
            `/orders/confirmation?order=${encodeURIComponent(data.orderId || '')}&receipt=${encodeURIComponent(data.receiptToken || '')}`,
          );
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });

      rzp.on('payment.failed', (failure) => {
        setSubmitError(failure.error?.description || 'Payment failed or was cancelled.');
        setSubmitting(false);
      });

      rzp.open();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Checkout failed.');
      setSubmitting(false);
    }
  }

  return (
    <main>
      <SiteHeader />

      <div className="page-shell section-pad-tight">
        <div className="page-top-meta">
          <Link href="/#shop" className="text-link-inline">
            <ArrowLeft size={14} />
            {t.continueShopping}
          </Link>
          <span>
            <LockKeyhole size={13} /> Secure encrypted checkout
          </span>
        </div>

        <h1 className="page-serif-title">{t.checkoutTitle}</h1>

        {hydrated && cartItems.length === 0 ? (
          <div className="panel-card empty-state-panel">
            <p>Your bag is currently empty.</p>
            <Link href="/#shop" className="button button-dark">
              Shop ZEROCAFF <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="checkout-grid">
            <form className="panel-card checkout-form" onSubmit={handleCheckoutSubmit}>
              {savedAddresses.length > 0 && (
                <div className="checkout-saved-strip">
                  <span className="field-label">Saved addresses</span>
                  <div className="saved-addr-pills">
                    {savedAddresses.map((addr) => (
                      <button
                        type="button"
                        key={addr.id}
                        className="chip-btn"
                        onClick={() => applySavedAddress(addr)}
                      >
                        {addr.label} · {addr.city}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="form-section">
                <h2>1. Contact details</h2>
                <div className="form-row-2">
                  <label className="form-field">
                    <span>Email address *</span>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </label>
                  <label className="form-field">
                    <span>Phone number *</span>
                    <input
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h2>2. Shipping address</h2>
                <div className="form-row-2">
                  <label className="form-field">
                    <span>Full name *</span>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>Country / Region *</span>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      autoComplete="country"
                    >
                      {supportedCountries.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flag} {c.name}
                        </option>
                      ))}
                    </select>
                    {!activeCountrySupported && activeWorldCountry && (
                      <small style={{ color: '#8d6c2a', fontSize: 11, marginTop: 4 }}>
                        Direct shipping to {activeWorldCountry.name} is pending approval. Choose an active shipping destination to check out.
                      </small>
                    )}
                  </label>
                </div>
                <label className="form-field">
                  <span>Street address *</span>
                  <input
                    type="text"
                    required
                    autoComplete="address-line1"
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="House/flat number, street, area"
                  />
                </label>
                <label className="form-field">
                  <span>Apartment, suite, landmark (optional)</span>
                  <input
                    type="text"
                    autoComplete="address-line2"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                  />
                </label>
                <div className="form-row-3">
                  <label className="form-field">
                    <span>City *</span>
                    <input
                      type="text"
                      required
                      autoComplete="address-level2"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>State / Province</span>
                    <input
                      type="text"
                      autoComplete="address-level1"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>Postal / ZIP code *</span>
                    <input
                      type="text"
                      required
                      autoComplete="postal-code"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                    />
                  </label>
                </div>
                <label className="form-field">
                  <span>Delivery note (optional)</span>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gate instructions or preferred delivery window"
                  />
                </label>
              </div>

              <div className="form-section">
                <h2>3. Payment method</h2>
                <div className="payment-methods">
                  <label className={`payment-option ${paymentMethod === 'razorpay' ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="razorpay"
                      checked={paymentMethod === 'razorpay'}
                      onChange={() => setPaymentMethod('razorpay')}
                    />
                    <div>
                      <strong>Razorpay Secure Payment</strong>
                      <p>UPI, Debit &amp; Credit Cards (Domestic &amp; International), Netbanking, Wallets.</p>
                    </div>
                  </label>

                  {quoteData?.quote.codEligible && (
                    <label className={`payment-option ${paymentMethod === 'cod' ? 'is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                      />
                      <div>
                        <strong>Cash on Delivery (India)</strong>
                        <p>Pay cash or UPI when your parcel arrives at your doorstep.</p>
                      </div>
                    </label>
                  )}
                </div>

                {quoteData && (!quoteData.paymentsReady.database || (paymentMethod === 'razorpay' && !quoteData.paymentsReady.razorpay)) && (
                  <div className="inline-notice inline-notice-warn">
                    <AlertCircle size={16} />
                    <span>
                      Live environment keys are not configured yet on this server ({!quoteData.paymentsReady.database ? 'Supabase' : ''}{!quoteData.paymentsReady.database && !quoteData.paymentsReady.razorpay ? ' & ' : ''}{paymentMethod === 'razorpay' && !quoteData.paymentsReady.razorpay ? 'Razorpay' : ''}). Add credentials to <code>.env.local</code> or Vercel Environment Variables to accept live orders.
                    </span>
                  </div>
                )}

                {quoteData && paymentMethod === 'razorpay' && quoteData.quote.currencyCode !== 'INR' && !quoteData.quote.fxIsLive && (
                  <div className="inline-notice inline-notice-warn">
                    <AlertCircle size={16} />
                    <span>
                      Foreign-currency checkout requires synced live FX rates. Switch to INR or trigger FX sync in the Admin Dashboard.
                    </span>
                  </div>
                )}
              </div>

              {submitError && (
                <div className="inline-notice inline-notice-error" role="alert">
                  <AlertCircle size={16} />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                className="button button-dark checkout-submit-btn"
                disabled={submitting || quoting || Boolean(quoteError) || !quoteData}
              >
                {submitting
                  ? 'Preparing secure checkout...'
                  : quoteData
                    ? `${paymentMethod === 'cod' ? t.placeCodOrder : t.payLabel} ${formatMinorAmount(quoteData.quote.totalMinor, quoteData.quote.currencyCode)}`
                    : 'Calculating total...'}
                <LockKeyhole size={16} />
              </button>
            </form>

            <aside className="panel-card checkout-summary">
              <h2>{t.orderSummary}</h2>
              {quoteError && (
                <div className="inline-notice inline-notice-error">{quoteError}</div>
              )}
              <div className="summary-lines">
                {(quoteData?.quote.items ?? cartItems.map((l) => ({
                  slug: l.product.slug,
                  name: `${l.product.name} (${l.product.netWeight})`,
                  quantity: l.quantity,
                  lineTotalMinor: l.product.priceInrPaise * l.quantity,
                  image: l.product.image,
                }))).map((item) => (
                  <div className="summary-line" key={item.slug}>
                    <div className="summary-thumb">
                      <Image src={item.image} alt={item.name} fill sizes="64px" />
                    </div>
                    <div>
                      <strong>{item.name}</strong>
                      <span>Qty {item.quantity}</span>
                    </div>
                    <span className="summary-amount">
                      {formatMinorAmount(item.lineTotalMinor, quoteData?.quote.currencyCode ?? 'INR')}
                    </span>
                  </div>
                ))}
              </div>

              {quoteData && (
                <div className="summary-totals">
                  <div>
                    <span>{t.subtotal}</span>
                    <span>{formatMinorAmount(quoteData.quote.subtotalMinor, quoteData.quote.currencyCode)}</span>
                  </div>
                  <div>
                    <span>{t.shippingLabel} ({quoteData.quote.zone.name})</span>
                    <span>
                      {quoteData.quote.shippingMinor === 0
                        ? t.freeShipping
                        : formatMinorAmount(quoteData.quote.shippingMinor, quoteData.quote.currencyCode)}
                    </span>
                  </div>
                  <div className="summary-tax-note">
                    <span>{quoteData.quote.taxLabel}</span>
                    {quoteData.quote.taxMinor > 0 && (
                      <span>{formatMinorAmount(quoteData.quote.taxMinor, quoteData.quote.currencyCode)}</span>
                    )}
                  </div>
                  <div className="summary-grand-total">
                    <strong>{t.totalLabel} ({quoteData.quote.currencyCode})</strong>
                    <strong>{formatMinorAmount(quoteData.quote.totalMinor, quoteData.quote.currencyCode)}</strong>
                  </div>
                  <p className="summary-delivery-note">
                    <Truck size={14} /> Estimated delivery: {quoteData.quote.shippingEstimate}. {quoteData.quote.zone.duties_note}
                  </p>
                  <p className="summary-delivery-note">
                    <ShieldCheck size={14} /> Totals are always recomputed server-side from live inventory.
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
