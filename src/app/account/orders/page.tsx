'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import AccountNav from '@/components/zc/account-nav';
import { formatMinorAmount, type CurrencyCode } from '@/lib/currency';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

type OrderRow = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  currency_code: CurrencyCode;
  total_minor: number;
  created_at: string;
};

export default function AccountOrdersPage() {
  const { user } = useStore();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const t = window.setTimeout(() => setLoading(true), 0);
    fetch('/api/account/orders')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { orders?: OrderRow[] } | null) => setOrders(j?.orders ?? []))
      .finally(() => setLoading(false));
    return () => window.clearTimeout(t);
  }, [user]);

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="zc-acct-layout">
          <AccountNav />
          <div className="panel-card">
            <h1 className="page-serif-title" style={{ fontSize: 32, marginBottom: 20 }}>My Orders</h1>
            {!user ? (
              <div className="empty-state-inline">
                <p className="muted-copy">Sign in to view your order history and tracking numbers.</p>
                <Link href="/login?next=/account/orders" className="button button-gold">Sign In</Link>
              </div>
            ) : loading ? (
              <p className="muted-copy">Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="empty-state-inline">
                <p className="muted-copy">You haven&apos;t placed any orders yet.</p>
                <Link href="/shop" className="button button-gold">Start Shopping</Link>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead><tr><th>Order #</th><th>Date</th><th>Status</th><th>Payment</th><th>Total</th><th /></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.order_number}</strong></td>
                        <td>{new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                        <td><span className="status-badge">{o.status}</span></td>
                        <td>{o.payment_status.replace('_', ' ')}</td>
                        <td>{formatMinorAmount(Number(o.total_minor), o.currency_code)}</td>
                        <td><Link href={`/account/orders/${o.id}`} className="inline-gold-link">View details</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
