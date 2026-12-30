'use client';

import { useMemo, useState } from 'react';
import { Download, Search, Users } from 'lucide-react';
import { useAdmin } from '@/components/admin/admin-context';

export default function CustomersPage() {
  const { customers, formatMoney, exportCsv } = useAdmin();
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState<'all' | 'VIP' | 'Repeat' | 'New' | 'At Risk'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      const okSeg = segment === 'all' || c.segment === segment;
      const okQ = !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
      return okSeg && okQ;
    });
  }, [customers, query, segment]);

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Customers Management</h1>
          <p>Global customer profiles, lifetime value, preferred language/currency, and retention segments.</p>
        </div>
        <button
          type="button"
          className="zc-btn zc-btn-gold"
          onClick={() =>
            exportCsv(
              'zerocaff-customers.csv',
              ['Name', 'Email', 'Country', 'Orders', 'LTV (INR)', 'Segment', 'Locale', 'Currency'],
              filtered.map((c) => [c.name, c.email, c.countryCode, c.ordersCount, c.lifetimeValueInr, c.segment, c.locale, c.currency]),
            )
          }
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      <section className="zc-card">
        <div className="zc-toolbar">
          <div className="zc-toolbar-group" style={{ flex: 1, maxWidth: 360 }}>
            <Search size={15} color="#e5b752" />
            <input className="zc-input" placeholder="Search customer name or email..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="zc-pills">
            {(['all', 'VIP', 'Repeat', 'New', 'At Risk'] as const).map((s) => (
              <button key={s} type="button" className={`zc-pill-btn ${segment === s ? 'is-active' : ''}`} onClick={() => setSegment(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Country</th>
                <th>Orders</th>
                <th>Lifetime Value</th>
                <th>Preferences</th>
                <th>Last Order</th>
                <th>Segment</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="zc-avatar" style={{ width: 32, height: 32, fontSize: 11 }}>
                        {c.name.split(' ').map((p) => p[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <strong>{c.name}</strong>
                        <div style={{ fontSize: 11, color: '#a69d8b' }}>{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{c.countryFlag} {c.countryCode}</td>
                  <td>{c.ordersCount}</td>
                  <td><strong>{formatMoney(c.lifetimeValueInr)}</strong></td>
                  <td style={{ fontSize: 11.5, color: '#bdb4a1' }}>{c.locale.toUpperCase()} · {c.currency}</td>
                  <td>{c.lastOrderAt}</td>
                  <td>
                    <span className={`zc-badge ${c.segment === 'VIP' ? 'zc-badge-active' : c.segment === 'At Risk' ? 'zc-badge-cancelled' : 'zc-badge-processing'}`}>
                      <Users size={11} /> {c.segment}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
