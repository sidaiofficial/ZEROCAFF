'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import AccountNav from '@/components/zc/account-nav';
import { formatMinorAmount, type CurrencyCode } from '@/lib/currency';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

type OrderDetail = {
  id: string;
  order_number: string;
  status: string;
  payment_method: string;
  payment_status: string;
  currency_code: CurrencyCode;
  subtotal_minor: number;
  shipping_minor: number;
  total_minor: number;
  shipping_estimate: string;
  tracking_carrier: string;
  tracking_number: string;
  shipping_address: Record<string, string>;
  created_at: string;
};

type OrderItem = {
  id: string;
  product_name: string;
  quantity: number;
  line_total_minor: number;
};

export default function AccountOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useStore();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || !params?.id) return;
    fetch(`/api/account/orders/${encodeURIComponent(params.id)}`)
      .then(async (res) => {
        const j = (await res.json()) as { order?: OrderDetail; items?: OrderItem[]; error?: string };
        if (!res.ok || !j.order) throw new Error(j.error || 'Order not found.');
        setOrder(j.order);
        setItems(j.items ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Order not found.'));
  }, [user, params?.id]);

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="zc-acct-layout">
          <AccountNav />
          <div className="panel-card">
            <Link href="/account/orders" className="text-link-inline" style={{ marginBottom: 14 }}>← Back to Orders</Link>
            {!user ? (
              <div className="empty-state-inline">
                <p className="muted-copy">Sign in to view order details.</p>
                <Link href="/login" className="button button-gold">Sign In</Link>
              </div>
            ) : error ? (
              <div className="inline-notice inline-notice-error">{error}</div>
            ) : !order ? (
              <p className="muted-copy">Loading order...</p>
            ) : (
              <>
                <h1 className="page-serif-title" style={{ fontSize: 32, marginBottom: 14 }}>Order {order.order_number}</h1>
                <div className="receipt-meta-grid">
                  <div><span>Status</span><strong className="status-badge">{order.status}</strong></div>
                  <div><span>Payment</span><strong>{order.payment_method.toUpperCase()} · {order.payment_status.replace('_', ' ')}</strong></div>
                  <div><span>Tracking</span><strong>{order.tracking_number ? `${order.tracking_carrier} · ${order.tracking_number}` : 'Pending dispatch'}</strong></div>
                  <div><span>Destination</span><strong>{order.shipping_address?.city}, {order.shipping_address?.countryCode}</strong></div>
                </div>
                <div className="receipt-items">
                  {items.map((it) => (
                    <div key={it.id} className="receipt-item-row">
                      <span>{it.product_name} × {it.quantity}</span>
                      <strong>{formatMinorAmount(Number(it.line_total_minor), order.currency_code)}</strong>
                    </div>
                  ))}
                  <div className="receipt-item-row receipt-subtotal"><span>Subtotal</span><span>{formatMinorAmount(Number(order.subtotal_minor), order.currency_code)}</span></div>
                  <div className="receipt-item-row receipt-subtotal"><span>Shipping</span><span>{Number(order.shipping_minor) === 0 ? 'Free' : formatMinorAmount(Number(order.shipping_minor), order.currency_code)}</span></div>
                  <div className="receipt-item-row receipt-total"><strong>Total</strong><strong>{formatMinorAmount(Number(order.total_minor), order.currency_code)}</strong></div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
