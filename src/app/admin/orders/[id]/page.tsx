'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Mail, Printer, Truck } from 'lucide-react';
import type { OrderStatus } from '@/lib/admin/types';
import { useAdmin } from '@/components/admin/admin-context';

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { orders, updateOrder, formatMoney, notify } = useAdmin();
  const order = orders.find((o) => o.id === params.id);

  const [status, setStatus] = useState<OrderStatus>(order?.status || 'processing');
  const [carrier, setCarrier] = useState(order?.trackingCarrier || '');
  const [tracking, setTracking] = useState(order?.trackingNumber || '');
  const [notes, setNotes] = useState(order?.notes || '');

  if (!order) {
    return (
      <div className="zc-card">
        <p>Order not found.</p>
        <Link href="/admin/orders" className="zc-btn zc-btn-gold">Back to Orders</Link>
      </div>
    );
  }

  function saveFulfillment() {
    if (!order) return;
    updateOrder(
      order.id,
      { status, trackingCarrier: carrier, trackingNumber: tracking, notes },
      `Status set to ${status}${tracking ? ` · Tracking ${tracking}` : ''}`,
    );
  }

  function handleRefund() {
    if (!order) return;
    updateOrder(order.id, { status: 'refunded', paymentStatus: 'refunded' }, 'Refund processed by admin');
  }

  return (
    <>
      <div className="zc-page-head">
        <div>
          <Link href="/admin/orders" className="zc-link-gold" style={{ marginBottom: 6 }}>
            <ArrowLeft size={13} /> Back to Orders
          </Link>
          <h1>Order {order.orderNumber}</h1>
          <p>
            {order.countryFlag} {order.countryName} · Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="zc-toolbar-group">
          <button type="button" className="zc-btn zc-btn-outline" onClick={() => window.print()}>
            <Printer size={14} /> Print Invoice
          </button>
          <button type="button" className="zc-btn zc-btn-gold" onClick={() => notify(`Notification queued for ${order.customerEmail}`)}>
            <Mail size={14} /> Email Customer
          </button>
        </div>
      </div>

      <div className="zc-grid-2" style={{ alignItems: 'start' }}>
        <div className="zc-stack-list" style={{ gap: 16 }}>
          <section className="zc-card">
            <div className="zc-card-head">
              <h2 className="zc-card-title">Order Items</h2>
              <span className={`zc-badge zc-badge-${order.status}`}>{order.status}</span>
            </div>
            <div className="zc-stack-list">
              {order.items.map((item, idx) => (
                <div key={idx} className="zc-top-item">
                  <Image src={item.image} alt={item.name} width={48} height={48} className="zc-thumb" />
                  <div style={{ flex: 1 }}>
                    <strong>{item.name}</strong>
                    <span style={{ fontSize: 11, color: '#a69d8b' }}>{item.sku} · Qty {item.qty}</span>
                  </div>
                  <strong>{formatMoney(item.unitPriceInr * item.qty)}</strong>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(229,183,82,0.2)', fontSize: 15 }}>
              <strong>Total</strong>
              <strong style={{ color: '#f7d67e' }}>{formatMoney(order.amountInr)}</strong>
            </div>
          </section>

          <section className="zc-card">
            <h2 className="zc-card-title" style={{ marginBottom: 12 }}>Order Timeline</h2>
            <div className="zc-stack-list">
              {order.timeline.map((t, i) => (
                <div key={i} className="zc-health-row">
                  <div>
                    <strong style={{ fontSize: 12.5 }}>{t.event}</strong>
                    <div style={{ fontSize: 11, color: '#a69d8b' }}>{t.note}</div>
                  </div>
                  <span style={{ fontSize: 11, color: '#736b5c' }}>{new Date(t.at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="zc-stack-list" style={{ gap: 16 }}>
          <section className="zc-card">
            <h2 className="zc-card-title" style={{ marginBottom: 12 }}>Customer &amp; Shipping</h2>
            <p style={{ fontSize: 13, margin: '0 0 6px' }}><strong>{order.customerName}</strong></p>
            <p style={{ fontSize: 12, color: '#a69d8b', margin: '0 0 12px', lineHeight: 1.6 }}>
              {order.customerEmail}<br />{order.customerPhone}<br />{order.shippingAddress}
            </p>
            <div className="zc-toolbar-group">
              <span className="zc-badge zc-badge-draft">{order.paymentMethod.toUpperCase()}</span>
              <span className={`zc-badge zc-badge-${order.paymentStatus}`}>{order.paymentStatus}</span>
            </div>
          </section>

          <section className="zc-card">
            <h2 className="zc-card-title" style={{ marginBottom: 12 }}>
              <Truck size={16} /> Fulfillment &amp; Tracking
            </h2>
            <div className="zc-field">
              <label>Order Status</label>
              <select className="zc-select" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
                {['pending', 'processing', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="zc-grid-2">
              <div className="zc-field">
                <label>Carrier</label>
                <input className="zc-input" value={carrier} onChange={(e) => setCarrier(e.target.value)} placeholder="DHL Express" />
              </div>
              <div className="zc-field">
                <label>Tracking #</label>
                <input className="zc-input" value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="AWB / Tracking ID" />
              </div>
            </div>
            <div className="zc-field">
              <label>Internal Notes</label>
              <textarea className="zc-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="zc-toolbar-group">
              <button type="button" className="zc-btn zc-btn-gold" onClick={saveFulfillment}>Save Update</button>
              <button type="button" className="zc-btn zc-btn-danger" onClick={handleRefund}>Issue Refund</button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
