'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Globe2,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildCountrySales,
  buildSalesSeries,
  computeKpiSummary,
} from '@/lib/admin/metrics';
import { currencyOptions } from '@/lib/currency';
import { localeOptions } from '@/lib/i18n';
import type { DateRangePreset } from '@/lib/admin/types';
import { useAdmin } from '@/components/admin/admin-context';
import WorldMap from '@/components/admin/world-map';

const DATE_PRESETS: Array<{ key: DateRangePreset; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last_7d', label: 'Last 7 Days' },
  { key: 'last_30d', label: 'Last 30 Days' },
  { key: 'this_month', label: 'This Month' },
  { key: 'custom', label: 'Custom' },
];

function KpiSparkBars({ seed }: { seed: number[] }) {
  return (
    <div className="zc-kpi-bars" aria-hidden="true">
      {seed.map((h, i) => (
        <i key={i} style={{ height: `${h}px` }} />
      ))}
    </div>
  );
}

export default function DashboardView() {
  const {
    meta,
    dateRange,
    setDateRange,
    customStart,
    customEnd,
    setCustomDates,
    formatMoney,
    products,
    orders,
    worldCountries,
    shippingZones,
    exportCsv,
  } = useAdmin();

  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  const kpi = useMemo(
    () => computeKpiSummary(orders, dateRange, customStart, customEnd),
    [orders, dateRange, customStart, customEnd],
  );
  const chartData = useMemo(
    () => buildSalesSeries(orders, granularity),
    [orders, granularity],
  );
  const countrySales = useMemo(() => buildCountrySales(orders), [orders]);

  const lowStockProducts = useMemo(
    () =>
      products
        .filter((p) => p.stock <= p.lowStockThreshold)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 3),
    [products],
  );

  const topProducts = useMemo(
    () => [...products].sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 3),
    [products],
  );
  const maxUnits = Math.max(1, topProducts[0]?.unitsSold ?? 1);

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatMoney(kpi.revenue),
      delta: kpi.revDelta,
      sub: 'All Markets',
      icon: <ShoppingBag size={20} />,
      bars: [16, 24, 20, 34, 42, 52],
    },
    {
      label: 'Total Orders',
      value: kpi.orders.toLocaleString('en-IN'),
      delta: kpi.ordDelta,
      sub: 'All Countries',
      icon: <ShoppingCart size={20} />,
      bars: [14, 22, 28, 30, 38, 46],
    },
    {
      label: 'Pending Orders',
      value: String(kpi.pending),
      delta: kpi.pendDelta,
      sub: 'Requires Action',
      icon: <Clock size={20} />,
      bars: [22, 18, 28, 20, 16, 26],
    },
    {
      label: 'Completed Orders',
      value: kpi.completed.toLocaleString('en-IN'),
      delta: kpi.compDelta,
      sub: 'Delivered',
      icon: <CheckCircle2 size={20} />,
      bars: [18, 26, 30, 38, 44, 52],
    },
    {
      label: 'Cancelled Orders',
      value: String(kpi.cancelled),
      delta: kpi.cancDelta,
      sub: 'Refunded',
      icon: <XCircle size={20} />,
      bars: [20, 14, 24, 18, 12, 16],
    },
  ];

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Welcome back, {meta.userName}!</h1>
          <p>Here&apos;s what&apos;s happening with your ZEROCAFF store today.</p>
        </div>

        <div className="zc-pills" role="tablist" aria-label="Date range filter">
          {DATE_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              className={`zc-pill-btn ${dateRange === preset.key ? 'is-active' : ''}`}
              onClick={() => setDateRange(preset.key)}
            >
              {preset.key === 'custom' && <Calendar size={12} />}
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {dateRange === 'custom' && (
        <div className="zc-card" style={{ padding: '12px 16px' }}>
          <div className="zc-toolbar-group">
            <span style={{ fontSize: 12, color: '#bdb4a1' }}>Custom range:</span>
            <input
              type="date"
              className="zc-input"
              style={{ width: 165, minHeight: 34 }}
              value={customStart}
              onChange={(e) => setCustomDates(e.target.value, customEnd)}
            />
            <span style={{ color: '#a69d8b' }}>to</span>
            <input
              type="date"
              className="zc-input"
              style={{ width: 165, minHeight: 34 }}
              value={customEnd}
              onChange={(e) => setCustomDates(customStart, e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Row 1: 5 KPI Cards */}
      <section className="zc-kpi-grid" aria-label="Key performance indicators">
        {kpiCards.map((card) => {
          const hasDelta = card.delta !== null;
          const isUp = (card.delta ?? 0) >= 0;
          return (
            <article key={card.label} className="zc-kpi-card">
              <div className="zc-kpi-icon">{card.icon}</div>
              <div className="zc-kpi-meta">
                <label>{card.label}</label>
                <strong>{card.value}</strong>
                {hasDelta ? (
                  <span className={`zc-kpi-delta ${isUp ? 'is-up' : 'is-down'}`}>
                    {isUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                    {isUp ? '+' : ''}
                    {card.delta}%
                  </span>
                ) : (
                  <span className="zc-kpi-delta" style={{ color: '#8a816f' }}>—</span>
                )}
                <span className="zc-kpi-sub">{card.sub}</span>
              </div>
              {kpi.orders > 0 && <KpiSparkBars seed={card.bars} />}
            </article>
          );
        })}
      </section>

      {/* Row 2: Sales Overview + Country-wise Sales + Low Stock Alerts */}
      <section className="zc-row-analytics">
        <article className="zc-card">
          <div className="zc-card-head" style={{ flexWrap: 'wrap' }}>
            <h2 className="zc-card-title">
              <BarChart3 size={17} /> Sales Overview
            </h2>
            <div className="zc-toolbar-group">
              {(['daily', 'weekly', 'monthly'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`zc-pill-btn ${granularity === g ? 'is-active' : ''}`}
                  style={{ height: 27, padding: '0 10px', fontSize: 10.5 }}
                  onClick={() => setGranularity(g)}
                >
                  {g[0].toUpperCase() + g.slice(1)}
                </button>
              ))}
              <button
                type="button"
                className="zc-btn zc-btn-outline zc-btn-sm"
                onClick={() =>
                  exportCsv(
                    `zerocaff-sales-${granularity}.csv`,
                    ['Period', 'Revenue (INR)', 'Orders'],
                    chartData.map((d) => [d.label, d.revenue, d.orders]),
                  )
                }
              >
                <Download size={12} /> Export
              </button>
            </div>
          </div>

          <div style={{ width: '100%', height: 242 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="zc-gold-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f3c862" stopOpacity={0.34} />
                    <stop offset="100%" stopColor="#f3c862" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(229,183,82,0.12)" vertical={false} />
                <XAxis dataKey="label" stroke="#a69d8b" tick={{ fill: '#a69d8b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#a69d8b" tick={{ fill: '#a69d8b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}K`} />
                <Tooltip
                  contentStyle={{
                    background: '#13100b',
                    border: '1px solid rgba(229,183,82,0.55)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: '#f7d67e', marginBottom: 4 }}
                  formatter={(value, name) => {
                    const num = Number(value ?? 0);
                    return name === 'Revenue' ? [formatMoney(num), 'Revenue'] : [num, 'Orders'];
                  }}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#f7d67e" strokeWidth={2.6} fill="url(#zc-gold-area)" dot={{ r: 3.5, fill: '#f7d67e', stroke: '#141008', strokeWidth: 1.5 }} />
                <Line type="monotone" dataKey="orders" name="Orders" stroke="#b9b2a4" strokeWidth={2} dot={{ r: 3, fill: '#d6cebf' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title">
              <Globe2 size={17} /> Country-wise Sales
            </h2>
            <Link href="/admin/markets" className="zc-link-gold">
              Markets <ArrowRight size={12} />
            </Link>
          </div>
          <div className="zc-country-grid">
            <WorldMap hotspots={countrySales} />
            <div className="zc-country-list">
              {countrySales.length === 0 ? (
                <p style={{ fontSize: 12, color: '#a69d8b' }}>No live orders yet.</p>
              ) : (
                countrySales.slice(0, 6).map((c) => (
                  <div key={c.code} className="zc-country-row">
                    <span>
                      <span>{c.flag}</span> {c.name}
                    </span>
                    <strong>{c.share}%</strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </article>

        <article className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title">
              <AlertTriangle size={17} /> Low Stock Alerts
            </h2>
            <Link href="/admin/inventory" className="zc-link-gold">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="zc-stack-list">
            {lowStockProducts.length === 0 ? (
              <p style={{ fontSize: 12, color: '#86efac' }}>All products are well stocked.</p>
            ) : (
              lowStockProducts.map((p) => (
                <Link key={p.id} href="/admin/inventory" className="zc-stock-item">
                  <Image src={p.images[0] || '/images/zerocaff-pouch-front.webp'} alt={p.name} width={44} height={44} className="zc-thumb" />
                  <div style={{ minWidth: 0 }}>
                    <strong>{p.name}</strong>
                    <span className="zc-low-pill">Only {p.stock} in stock</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </article>
      </section>

      {/* Row 3: Recent Orders + Top Selling Products + Quick Actions */}
      <section className="zc-row-middle">
        <article className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title">
              <ShoppingBag size={17} /> Recent Orders
            </h2>
            <Link href="/admin/orders" className="zc-link-gold">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="zc-table-wrap">
            <table className="zc-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Country</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#a69d8b', padding: '24px 10px' }}>
                      No orders placed yet. Real orders from checkout will appear here automatically.
                    </td>
                  </tr>
                ) : (
                  orders.slice(0, 5).map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link href={`/admin/orders/${order.id}`} className="zc-link-gold" style={{ fontWeight: 700 }}>
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td>{order.customerName}</td>
                      <td>
                        <span title={order.countryName}>{order.countryFlag}</span>
                      </td>
                      <td style={{ fontVariantNumeric: 'tabular-nums' }}>{formatMoney(order.amountInr)}</td>
                      <td>
                        <span className={`zc-badge zc-badge-${order.status}`}>{order.status}</span>
                      </td>
                      <td style={{ color: '#a69d8b', whiteSpace: 'nowrap' }}>
                        {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title">
              <Trophy size={17} /> Top Selling Products
            </h2>
            <Link href="/admin/products" className="zc-link-gold">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="zc-stack-list">
            {topProducts.map((p) => (
              <Link key={p.id} href="/admin/products" className="zc-top-item">
                <Image src={p.images[0] || '/images/zerocaff-pouch-front.webp'} alt={p.name} width={44} height={44} className="zc-thumb" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong>{p.name}</strong>
                    <span style={{ fontSize: 11, color: '#f7d67e', whiteSpace: 'nowrap' }}>
                      {formatMoney(p.revenueInr)}
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: '#a69d8b' }}>{p.unitsSold} sold</span>
                  <div className="zc-progress-track">
                    <div className="zc-progress-fill" style={{ width: `${Math.round((p.unitsSold / maxUnits) * 100)}%` }} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </article>

        <article className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title">
              <Zap size={17} /> Quick Actions
            </h2>
          </div>
          <div className="zc-stack-list">
            <Link href="/admin/products?new=1" className="zc-quick-btn">
              <Plus size={16} /> Add New Product
            </Link>
            <Link href="/admin/orders" className="zc-quick-btn">
              <ShoppingBag size={16} /> Manage Orders
            </Link>
            <Link href="/admin/analytics" className="zc-quick-btn">
              <BarChart3 size={16} /> View Reports
            </Link>
            <Link href="/admin/coupons" className="zc-quick-btn">
              <Tag size={16} /> Manage Coupons
            </Link>
            <Link href="/admin/markets" className="zc-quick-btn">
              <Globe2 size={16} /> International Markets
            </Link>
          </div>
        </article>
      </section>

      {/* Row 4: Global Settings + ZEROCAFF Brand Banner */}
      <section className="zc-row-bottom">
        <article className="zc-card">
          <div className="zc-card-head">
            <h2 className="zc-card-title">
              <Globe2 size={17} /> Global Settings
            </h2>
            <span className="zc-badge zc-badge-active">Active</span>
          </div>
          <div className="zc-country-grid">
            <div className="zc-country-list">
              <div className="zc-country-row">
                <span>Directory Countries</span>
                <strong>{worldCountries.length}</strong>
              </div>
              <div className="zc-country-row">
                <span>Active Checkout</span>
                <strong>{worldCountries.filter((c) => c.checkoutEnabled).length} / {worldCountries.length}</strong>
              </div>
              <div className="zc-country-row">
                <span>Active Languages</span>
                <strong>{localeOptions.length}</strong>
              </div>
              <div className="zc-country-row">
                <span>Supported Currencies</span>
                <strong>{currencyOptions.length}</strong>
              </div>
              <div className="zc-country-row">
                <span>Shipping Zones</span>
                <strong>{shippingZones.filter((z) => z.isActive).length}</strong>
              </div>
            </div>
            <WorldMap hotspots={countrySales.slice(0, 4)} compact />
          </div>
        </article>

        <article className="zc-brand-banner">
          <div>
            <strong>ZEROCAFF</strong>
            <small>SAY NO TO CAFFEINE</small>
            <p>Pure Coffee. Zero Caffeine.</p>
          </div>
          <Image
            src="/images/zerocaff-logo.webp"
            alt="ZEROCAFF emblem"
            width={96}
            height={96}
          />
        </article>
      </section>
    </>
  );
}
