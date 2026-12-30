'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Printer } from 'lucide-react';
import { formatMinorAmount, type CurrencyCode } from '@/lib/currency';
import { SiteFooter, SiteHeader } from '@/components/site-chrome';

type ReceiptOrder = {
  id: string;
  order_number: string;
  email: string;
  status: string;
  payment_method: string;
  payment_status: string;
  currency_code: CurrencyCode;
  subtotal_minor: number;
  shipping_minor: number;
  total_minor: number;
  shipping_estimate: string;
  shipping_address: Record<string, string>;
  tracking_carrier: string;
  tracking_number: string;
  created_at: string;
};

type ReceiptItem = {
  id: string;
  product_name: string;
  quantity: number;
  line_total_minor: number;
};

function ConfirmationContent() {
  const params = useSearchParams();
  const orderId = params.get('order') || '';
  const receipt = params.get('receipt') || '';
  const [order, setOrder] = useState<ReceiptOrder | null>(null);
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      const t = window.setTimeout(() => {
        setError('Missing order reference.');
        setLoading(false);
      }, 0);
      return () => window.clearTimeout(t);
    }

    fetch(`/api/checkout/receipt?order=${encodeURIComponent(orderId)}&receipt=${encodeURIComponent(receipt)}`)
      .then(async (res) => {
        const json = (await res.json()) as {
          order?: ReceiptOrder;
          items?: ReceiptItem[];
          error?: string;
        };
        if (!res.ok || !json.order) throw new Error(json.error || 'Could not load order receipt.');
        setOrder(json.order);
        setItems(json.items ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load order receipt.'))
      .finally(() => setLoading(false));
  }, [orderId, receipt]);

  if (loading) {
    return (
      <div className="panel-card empty-state-panel">
        <p>Loading your order confirmation...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="panel-card empty-state-panel">
        <p>{error || 'Order receipt unavailable.'}</p>
        <Link href="/account" className="button button-dark">
          View my account
        </Link>
      </div>
    );
  }

  const addr = order.shipping_address || {};

  return (
    <div className="panel-card receipt-card">
      <div className="receipt-header">
        <CheckCircle2 size={38} className="receipt-check" />
        <div>
          <p className="eyebrow" style={{ marginBottom: 6 }}>
            <span />
            ORDER {order.order_number}
          </p>
          <h1>Thank you for your order.</h1>
          <p>
            Confirmation sent to <strong>{order.email}</strong>.
          </p>
        </div>
      </div>

      <div className="receipt-meta-grid">
        <div>
          <span>Status</span>
          <strong className="status-badge">{order.status}</strong>
        </div>
        <div>
          <span>Payment</span>
          <strong>
            {order.payment_method.toUpperCase()} · {order.payment_status.replace('_', ' ')}
          </strong>
        </div>
        <div>
          <span>Delivery estimate</span>
          <strong>{order.shipping_estimate || '5–10 business days'}</strong>
        </div>
        <div>
          <span>Delivering to</span>
          <strong>
            {addr.fullName}, {addr.city}, {addr.countryCode}
          </strong>
        </div>
      </div>

      <div className="receipt-items">
        {items.map((item) => (
          <div key={item.id} className="receipt-item-row">
            <span>
              {item.product_name} × {item.quantity}
            </span>
            <strong>{formatMinorAmount(Number(item.line_total_minor), order.currency_code)}</strong>
          </div>
        ))}
        <div className="receipt-item-row receipt-subtotal">
          <span>Subtotal</span>
          <span>{formatMinorAmount(Number(order.subtotal_minor), order.currency_code)}</span>
        </div>
        <div className="receipt-item-row receipt-subtotal">
          <span>Shipping</span>
          <span>
            {Number(order.shipping_minor) === 0
              ? 'Free'
              : formatMinorAmount(Number(order.shipping_minor), order.currency_code)}
          </span>
        </div>
        <div className="receipt-item-row receipt-total">
          <strong>Total</strong>
          <strong>{formatMinorAmount(Number(order.total_minor), order.currency_code)}</strong>
        </div>
      </div>

      <div className="receipt-actions">
        <button type="button" className="button button-dark" onClick={() => window.print()}>
          <Printer size={15} /> Print receipt
        </button>
        <Link href="/account" className="text-link text-link-dark">
          Track in account <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <main>
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <Suspense fallback={<div className="panel-card empty-state-panel">Loading receipt...</div>}>
          <ConfirmationContent />
        </Suspense>
      </section>
      <SiteFooter />
    </main>
  );
}
