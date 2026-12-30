'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Download, Eye, Search } from 'lucide-react';
import type { OrderStatus } from '@/lib/admin/types';
import { useAdmin } from '@/components/admin/admin-context';

const STATUS_TABS: Array<'all' | OrderStatus> = [
  'all',
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

export default function OrdersManagementPage() {
  const { orders, formatMoney, exportCsv } = useAdmin();
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = orders.filter((o) => {
      const okStatus = statusFilter === 'all' || o.status === statusFilter;
      const okQuery =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.countryName.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
    return [...list].sort((a, b) =>
      sortBy === 'amount'
        ? b.amountInr - a.amountInr
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [orders, query, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Orders Management</h1>
          <p>Search, verify payments, update fulfillment statuses, generate invoices, and track international shipments.</p>
        </div>
        <button
          type="button"
          className="zc-btn zc-btn-gold"
          onClick={() =>
            exportCsv(
              'zerocaff-orders.csv',
              ['Order #', 'Customer', 'Email', 'Country', 'Amount (INR)', 'Payment', 'Status', 'Date'],
              filtered.map((o) => [o.orderNumber, o.customerName, o.customerEmail, o.countryName, o.amountInr, o.paymentStatus, o.status, o.createdAt]),
            )
          }
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      <section className="zc-card">
        <div className="zc-toolbar">
          <div className="zc-toolbar-group" style={{ flex: 1, maxWidth: 400 }}>
            <Search size={15} color="#e5b752" />
            <input
              className="zc-input"
              placeholder="Search order #, customer, email, or country..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select className="zc-top-select" value={sortBy} onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}>
            <option value="date">Sort: Newest first</option>
            <option value="amount">Sort: Highest amount</option>
          </select>
        </div>

        <div className="zc-pills" style={{ marginBottom: 14 }}>
          {STATUS_TABS.map((s) => (
            <button
              key={s}
              type="button"
              className={`zc-pill-btn ${statusFilter === s ? 'is-active' : ''}`}
              onClick={() => {
                setStatusFilter(s);
                setPage(1);
              }}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Country</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/orders/${o.id}`} className="zc-link-gold" style={{ fontWeight: 700 }}>
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td>
                    <div>{o.customerName}</div>
                    <span style={{ fontSize: 11, color: '#a69d8b' }}>{o.customerEmail}</span>
                  </td>
                  <td>{o.countryFlag} {o.countryName}</td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}><strong>{formatMoney(o.amountInr)}</strong></td>
                  <td><span className={`zc-badge zc-badge-${o.paymentStatus}`}>{o.paymentStatus.replace('_', ' ')}</span></td>
                  <td><span className={`zc-badge zc-badge-${o.status}`}>{o.status}</span></td>
                  <td style={{ color: '#a69d8b' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Link href={`/admin/orders/${o.id}`} className="zc-btn zc-btn-outline zc-btn-sm">
                      <Eye size={13} /> View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="zc-toolbar" style={{ marginTop: 14, marginBottom: 0 }}>
          <span style={{ fontSize: 12, color: '#a69d8b' }}>
            Showing {paginated.length} of {filtered.length} orders · Page {page} of {totalPages}
          </span>
          <div className="zc-toolbar-group">
            <button type="button" className="zc-btn zc-btn-outline zc-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
            <button type="button" className="zc-btn zc-btn-outline zc-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        </div>
      </section>
    </>
  );
}
