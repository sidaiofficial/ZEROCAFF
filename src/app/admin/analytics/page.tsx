'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Download } from 'lucide-react';
import { DEMO_COUNTRY_SALES, DEMO_SALES_SERIES } from '@/lib/admin/demo-data';
import { useAdmin } from '@/components/admin/admin-context';

const GOLD_PALETTE = ['#f7d67e', '#d4a243', '#b88224', '#8e651c', '#694b16', '#3d2f18'];

export default function AnalyticsPage() {
  const { products, formatMoney, exportCsv } = useAdmin();

  const productData = products.map((p) => ({
    name: p.name.replace(' Coffee ', ' '),
    revenue: p.revenueInr,
    units: p.unitsSold,
  }));

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Analytics &amp; Reports</h1>
          <p>Revenue velocity, international market share, SKU contribution, and exportable CSV reports.</p>
        </div>
        <button
          type="button"
          className="zc-btn zc-btn-gold"
          onClick={() =>
            exportCsv(
              'zerocaff-analytics-report.csv',
              ['Country', 'Share (%)', 'Revenue (INR)'],
              DEMO_COUNTRY_SALES.map((c) => [c.name, c.share, c.revenueInr]),
            )
          }
        >
          <Download size={14} /> Download Report CSV
        </button>
      </div>

      <div className="zc-grid-2">
        <section className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title"><BarChart3 size={17} /> Monthly Revenue</h2>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_SALES_SERIES.monthly}>
                <CartesianGrid stroke="rgba(229,183,82,0.12)" vertical={false} />
                <XAxis dataKey="label" stroke="#a69d8b" tick={{ fill: '#a69d8b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#a69d8b" tick={{ fill: '#a69d8b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#13100b', border: '1px solid rgba(229,183,82,0.5)', borderRadius: 10 }} formatter={(v) => formatMoney(Number(v ?? 0))} />
                <Bar dataKey="revenue" fill="#e5b752" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title">Revenue Share by Market</h2>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={DEMO_COUNTRY_SALES} dataKey="share" nameKey="name" innerRadius={64} outerRadius={102} paddingAngle={3}>
                  {DEMO_COUNTRY_SALES.map((entry, idx) => (
                    <Cell key={entry.code} fill={GOLD_PALETTE[idx % GOLD_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#13100b', border: '1px solid rgba(229,183,82,0.5)', borderRadius: 10 }} formatter={(v) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="zc-card">
        <div className="zc-card-head">
          <h2 className="zc-card-title">Product Revenue Breakdown</h2>
        </div>
        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead><tr><th>Product</th><th>Units Sold</th><th>Revenue</th></tr></thead>
            <tbody>
              {productData.map((row) => (
                <tr key={row.name}>
                  <td><strong>{row.name}</strong></td>
                  <td>{row.units}</td>
                  <td><strong style={{ color: '#f7d67e' }}>{formatMoney(row.revenue)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
