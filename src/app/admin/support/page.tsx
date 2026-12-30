'use client';

import { useState } from 'react';
import { Check, MessageSquareHeart, Star, X } from 'lucide-react';
import { useAdmin } from '@/components/admin/admin-context';

export default function SupportPage() {
  const { reviews, updateReviewStatus, tickets, updateTicketStatus } = useAdmin();
  const [tab, setTab] = useState<'tickets' | 'reviews'>('tickets');

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Reviews &amp; Support</h1>
          <p>Moderate verified product reviews and resolve international customer support tickets.</p>
        </div>
        <div className="zc-pills">
          <button type="button" className={`zc-pill-btn ${tab === 'tickets' ? 'is-active' : ''}`} onClick={() => setTab('tickets')}>
            Support Tickets ({tickets.length})
          </button>
          <button type="button" className={`zc-pill-btn ${tab === 'reviews' ? 'is-active' : ''}`} onClick={() => setTab('reviews')}>
            Product Reviews ({reviews.length})
          </button>
        </div>
      </div>

      {tab === 'tickets' ? (
        <section className="zc-card">
          <div className="zc-table-wrap">
            <table className="zc-table">
              <thead><tr><th>Ticket</th><th>Customer</th><th>Order</th><th>Subject</th><th>Priority</th><th>Status</th></tr></thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.ticketNumber}</strong></td>
                    <td><div>{t.customerName}</div><span style={{ fontSize: 11, color: '#a69d8b' }}>{t.customerEmail}</span></td>
                    <td>{t.orderNumber || '—'}</td>
                    <td>
                      <strong>{t.subject}</strong>
                      <div style={{ fontSize: 11, color: '#a69d8b', maxWidth: 320 }}>{t.message}</div>
                    </td>
                    <td><span className={`zc-badge zc-badge-${t.priority}`}>{t.priority}</span></td>
                    <td>
                      <select
                        className="zc-top-select"
                        style={{ height: 30, fontSize: 11 }}
                        value={t.status}
                        onChange={(e) => updateTicketStatus(t.id, e.target.value as typeof t.status)}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="waiting_customer">Waiting Customer</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title"><MessageSquareHeart size={17} /> Customer Reviews</h2>
          </div>
          <div className="zc-stack-list">
            {reviews.map((r) => (
              <div key={r.id} className="zc-stock-item" style={{ justifyContent: 'space-between', alignItems: 'flex-start', padding: 14, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ color: '#f7d67e', display: 'inline-flex' }}>
                      {Array.from({ length: r.rating }).map((_, idx) => <Star key={idx} size={13} fill="#f7d67e" />)}
                    </span>
                    <strong>{r.title}</strong>
                    <span className={`zc-badge zc-badge-${r.status}`}>{r.status}</span>
                  </div>
                  <p style={{ fontSize: 12, color: '#ddd4c2', margin: '4px 0 6px' }}>{r.body}</p>
                  <span style={{ fontSize: 11, color: '#a69d8b' }}>
                    {r.countryFlag} {r.customerName} · {r.productName} {r.verified ? '· Verified Buyer' : ''}
                  </span>
                </div>
                <div className="zc-toolbar-group">
                  <button type="button" className="zc-btn zc-btn-gold zc-btn-sm" onClick={() => updateReviewStatus(r.id, 'approved')}>
                    <Check size={12} /> Approve
                  </button>
                  <button type="button" className="zc-btn zc-btn-danger zc-btn-sm" onClick={() => updateReviewStatus(r.id, 'rejected')}>
                    <X size={12} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
