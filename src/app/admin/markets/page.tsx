'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Globe2,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  WORLD_REGIONS,
  type CountryMarketStatus,
  type WorldRegion,
} from '@/lib/admin/countries-195';
import { CountryFlag } from '@/components/admin/country-flag';
import { useAdmin } from '@/components/admin/admin-context';
import WorldMap from '@/components/admin/world-map';
import { buildCountrySales } from '@/lib/admin/metrics';

const STATUS_OPTIONS: Array<'all' | CountryMarketStatus> = [
  'all',
  'prospecting',
  'research',
  'compliance_pending',
  'launch_ready',
  'active',
  'paused',
];

export default function GlobalMarketsDirectoryPage() {
  const { orders, worldCountries, updateWorldCountry, exportCsv, notify } = useAdmin();
  const mapHotspots = useMemo(() => buildCountrySales(orders), [orders]);

  const [regionFilter, setRegionFilter] = useState<'All' | WorldRegion>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | CountryMarketStatus>('all');
  const [capabilityFilter, setCapabilityFilter] = useState<
    'all' | 'website' | 'checkout' | 'shipping' | 'distributors'
  >('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name_asc' | 'name_desc' | 'region' | 'currency' | 'revenue'>('name_asc');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [pageSize, setPageSize] = useState(24);
  const [page, setPage] = useState(1);
  const [syncing, setSyncing] = useState(false);

  const summary = useMemo(() => {
    const counts = {
      prospecting: 0,
      website: 0,
      checkout: 0,
      shipping: 0,
      distributors: 0,
    };
    for (const c of worldCountries) {
      if (c.marketStatus === 'prospecting') counts.prospecting += 1;
      if (c.websiteEnabled) counts.website += 1;
      if (c.checkoutEnabled) counts.checkout += 1;
      if (c.shippingEnabled) counts.shipping += 1;
      if (c.distributorAppsEnabled) counts.distributors += 1;
    }
    return counts;
  }, [worldCountries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = worldCountries.filter((c) => {
      if (regionFilter !== 'All' && c.region !== regionFilter) return false;
      if (statusFilter !== 'all' && c.marketStatus !== statusFilter) return false;
      if (capabilityFilter === 'website' && !c.websiteEnabled) return false;
      if (capabilityFilter === 'checkout' && !c.checkoutEnabled) return false;
      if (capabilityFilter === 'shipping' && !c.shippingEnabled) return false;
      if (capabilityFilter === 'distributors' && !c.distributorAppsEnabled) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.currencyCode.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name_desc') return b.name.localeCompare(a.name);
      if (sortBy === 'region') return a.region.localeCompare(b.region) || a.name.localeCompare(b.name);
      if (sortBy === 'currency') return a.currencyCode.localeCompare(b.currencyCode) || a.name.localeCompare(b.name);
      if (sortBy === 'revenue') return b.revenueInr - a.revenueInr || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
  }, [worldCountries, regionFilter, statusFilter, capabilityFilter, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  async function handleSyncFx() {
    setSyncing(true);
    try {
      const res = await fetch('/api/admin/exchange-rates/sync', { method: 'POST' });
      if (res.ok) notify('Live FX rates synced to Supabase');
      else {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        notify(j.error || 'Run schema + sign in as admin to persist FX sync', 'info');
      }
    } finally {
      setSyncing(false);
    }
  }

  function handleExportCsv() {
    exportCsv(
      'zerocaff-195-countries.csv',
      ['ISO2', 'ISO3', 'Country', 'Region', 'Currency', 'Symbol', 'Language', 'Status', 'Website', 'Checkout', 'Shipping', 'Distributor Apps'],
      filtered.map((c) => [
        c.code,
        c.iso3,
        c.name,
        c.region,
        c.currencyCode,
        c.currencySymbol,
        c.defaultLanguage,
        c.marketStatus,
        c.websiteEnabled ? 'Yes' : 'No',
        c.checkoutEnabled ? 'Yes' : 'No',
        c.shippingEnabled ? 'Yes' : 'No',
        c.distributorAppsEnabled ? 'Yes' : 'No',
      ]),
    );
  }

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Worldwide 195 Country Management</h1>
          <p>193 UN Member States + Holy See (VA) + State of Palestine (PS) — real SVG national flags, independent launch controls, and Supabase-synced compliance.</p>
        </div>
        <div className="zc-toolbar-group">
          <button type="button" className="zc-btn zc-btn-outline" onClick={handleExportCsv}>
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className="zc-btn zc-btn-gold" onClick={handleSyncFx} disabled={syncing}>
            <RefreshCw size={14} /> {syncing ? 'Syncing FX...' : 'Sync Live FX'}
          </button>
        </div>
      </div>

      <div className="zc-safety-note">
        <ShieldAlert size={16} />
        <span>
          <strong>Safe Launch Default:</strong> All 195 countries start in <strong>Prospecting</strong> with Website, Checkout, Shipping, and Distributor Applications disabled. Enable each capability individually only after regulatory, logistical, payment, and commercial approval.
        </span>
      </div>

      {/* KPI Row */}
      <div className="zc-kpi-grid" style={{ gridTemplateColumns: 'repeat(6, minmax(0, 1fr))' }}>
        <div className="zc-card" style={{ padding: '14px 16px' }}>
          <span style={{ fontSize: 10.5, color: '#a69d8b' }}>Total Directory</span>
          <strong style={{ display: 'block', fontSize: 22, marginTop: 4 }}>{worldCountries.length}</strong>
        </div>
        <div className="zc-card" style={{ padding: '14px 16px' }}>
          <span style={{ fontSize: 10.5, color: '#a69d8b' }}>Prospecting</span>
          <strong style={{ display: 'block', fontSize: 22, marginTop: 4, color: '#e2dac9' }}>{summary.prospecting}</strong>
        </div>
        <div className="zc-card" style={{ padding: '14px 16px' }}>
          <span style={{ fontSize: 10.5, color: '#a69d8b' }}>Website Enabled</span>
          <strong style={{ display: 'block', fontSize: 22, marginTop: 4, color: '#f7d67e' }}>{summary.website}</strong>
        </div>
        <div className="zc-card" style={{ padding: '14px 16px' }}>
          <span style={{ fontSize: 10.5, color: '#a69d8b' }}>Checkout Live</span>
          <strong style={{ display: 'block', fontSize: 22, marginTop: 4, color: '#86efac' }}>{summary.checkout}</strong>
        </div>
        <div className="zc-card" style={{ padding: '14px 16px' }}>
          <span style={{ fontSize: 10.5, color: '#a69d8b' }}>Shipping Active</span>
          <strong style={{ display: 'block', fontSize: 22, marginTop: 4, color: '#7dd3fc' }}>{summary.shipping}</strong>
        </div>
        <div className="zc-card" style={{ padding: '14px 16px' }}>
          <span style={{ fontSize: 10.5, color: '#a69d8b' }}>Distributor Apps</span>
          <strong style={{ display: 'block', fontSize: 22, marginTop: 4, color: '#fcd34d' }}>{summary.distributors}</strong>
        </div>
      </div>

      {/* 6 Regional Filter Cards + All */}
      <section className="zc-region-cards" aria-label="Filter by region">
        <button
          type="button"
          className={`zc-region-card ${regionFilter === 'All' ? 'is-active' : ''}`}
          onClick={() => {
            setRegionFilter('All');
            setPage(1);
          }}
        >
          <strong>195</strong>
          <span>All Sovereign Regions</span>
        </button>
        {WORLD_REGIONS.map((reg) => (
          <button
            type="button"
            key={reg.name}
            className={`zc-region-card ${regionFilter === reg.name ? 'is-active' : ''}`}
            onClick={() => {
              setRegionFilter(reg.name);
              setPage(1);
            }}
          >
            <strong>{reg.count}</strong>
            <span>{reg.name}</span>
          </button>
        ))}
      </section>

      <section className="zc-card" style={{ padding: '14px 18px' }}>
        <div className="zc-card-head" style={{ marginBottom: 8 }}>
          <h2 className="zc-card-title"><Globe2 size={16} /> Global Market Footprint</h2>
          <span style={{ fontSize: 11, color: '#a69d8b' }}>
            Showing {filtered.length} matching countries
          </span>
        </div>
        <WorldMap hotspots={mapHotspots} compact />
      </section>

      {/* Search, Status, Capability, Sort & View Controls */}
      <section className="zc-card">
        <div className="zc-toolbar">
          <div className="zc-toolbar-group" style={{ flex: 1, minWidth: 250 }}>
            <Search size={15} color="#e5b752" />
            <input
              className="zc-input"
              placeholder="Search country name, ISO2 (US/IN/VA/PS), ISO3, currency..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="zc-toolbar-group">
            <select
              className="zc-top-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | CountryMarketStatus);
                setPage(1);
              }}
              aria-label="Market status filter"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  Status: {s === 'all' ? 'All' : s.replace('_', ' ')}
                </option>
              ))}
            </select>

            <select
              className="zc-top-select"
              value={capabilityFilter}
              onChange={(e) => {
                setCapabilityFilter(e.target.value as typeof capabilityFilter);
                setPage(1);
              }}
              aria-label="Capability filter"
            >
              <option value="all">Access: All</option>
              <option value="website">Website Enabled</option>
              <option value="checkout">Checkout Enabled</option>
              <option value="shipping">Shipping Enabled</option>
              <option value="distributors">Distributor Apps Open</option>
            </select>

            <select
              className="zc-top-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort countries"
            >
              <option value="name_asc">Sort: Name A–Z</option>
              <option value="name_desc">Sort: Name Z–A</option>
              <option value="region">Sort: Region</option>
              <option value="currency">Sort: Currency</option>
              <option value="revenue">Sort: Revenue</option>
            </select>

            <select
              className="zc-top-select"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Items per page"
            >
              <option value={24}>24 / page</option>
              <option value={48}>48 / page</option>
              <option value={96}>96 / page</option>
              <option value={195}>Show All (195)</option>
            </select>

            <div className="zc-toolbar-group" style={{ gap: 4 }}>
              <button
                type="button"
                className={`zc-icon-btn ${viewMode === 'grid' ? 'zc-btn-gold' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Flag cards grid view"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                className={`zc-icon-btn ${viewMode === 'table' ? 'zc-btn-gold' : ''}`}
                onClick={() => setViewMode('table')}
                aria-label="Table view"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div className="zc-country-grid-cards">
            {paginated.map((c) => (
              <article key={c.code} className="zc-wc-card">
                <div className="zc-wc-card-top">
                  <CountryFlag code={c.code} name={c.name} width={38} height={28} />
                  <div className="zc-wc-card-title">
                    <strong title={c.name}>{c.name}</strong>
                    <span>{c.code} · {c.iso3} · {c.region}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`zc-badge zc-badge-${c.marketStatus}`}>
                    {c.marketStatus.replace('_', ' ')}
                  </span>
                  <span style={{ fontSize: 11, color: '#f7d67e', fontWeight: 600 }}>
                    {c.currencyCode} ({c.currencySymbol})
                  </span>
                </div>

                <div className="zc-wc-meta">
                  <div>Lang: <strong>{c.defaultLanguage.toUpperCase()}</strong></div>
                  <div>Orders: <strong>{c.ordersCount}</strong></div>
                  <div>Pouch: <strong>₹{c.localPricePouch250gInr}</strong></div>
                  <div>Jar: <strong>₹{c.localPriceJar100gInr}</strong></div>
                </div>

                <div className="zc-wc-toggles">
                  <div className="zc-toggle-mini">
                    <span>Website</span>
                    <button
                      type="button"
                      className={`zc-switch ${c.websiteEnabled ? 'is-on' : ''}`}
                      onClick={() => void updateWorldCountry(c.code, { websiteEnabled: !c.websiteEnabled })}
                      aria-label={`Toggle website for ${c.name}`}
                    />
                  </div>
                  <div className="zc-toggle-mini">
                    <span>Checkout</span>
                    <button
                      type="button"
                      className={`zc-switch ${c.checkoutEnabled ? 'is-on' : ''}`}
                      onClick={() => void updateWorldCountry(c.code, { checkoutEnabled: !c.checkoutEnabled })}
                      aria-label={`Toggle checkout for ${c.name}`}
                    />
                  </div>
                  <div className="zc-toggle-mini">
                    <span>Shipping</span>
                    <button
                      type="button"
                      className={`zc-switch ${c.shippingEnabled ? 'is-on' : ''}`}
                      onClick={() => void updateWorldCountry(c.code, { shippingEnabled: !c.shippingEnabled })}
                      aria-label={`Toggle shipping for ${c.name}`}
                    />
                  </div>
                  <div className="zc-toggle-mini">
                    <span>Distributors</span>
                    <button
                      type="button"
                      className={`zc-switch ${c.distributorAppsEnabled ? 'is-on' : ''}`}
                      onClick={() => void updateWorldCountry(c.code, { distributorAppsEnabled: !c.distributorAppsEnabled })}
                      aria-label={`Toggle distributor applications for ${c.name}`}
                    />
                  </div>
                </div>

                <Link href={`/admin/markets/${c.code.toLowerCase()}`} className="zc-btn zc-btn-outline zc-btn-sm" style={{ width: '100%' }}>
                  Manage Country <ArrowRight size={13} />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="zc-table-wrap">
            <table className="zc-table">
              <thead>
                <tr>
                  <th>Country</th>
                  <th>Region</th>
                  <th>Currency</th>
                  <th>Status</th>
                  <th>Website</th>
                  <th>Checkout</th>
                  <th>Shipping</th>
                  <th>Distributors</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {paginated.map((c) => (
                  <tr key={c.code}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <CountryFlag code={c.code} name={c.name} width={28} height={21} />
                        <div>
                          <strong>{c.name}</strong>
                          <div style={{ fontSize: 10.5, color: '#a69d8b' }}>{c.code} · {c.iso3}</div>
                        </div>
                      </div>
                    </td>
                    <td>{c.region}</td>
                    <td>{c.currencyCode} ({c.currencySymbol})</td>
                    <td><span className={`zc-badge zc-badge-${c.marketStatus}`}>{c.marketStatus.replace('_', ' ')}</span></td>
                    <td><button type="button" className={`zc-switch ${c.websiteEnabled ? 'is-on' : ''}`} onClick={() => void updateWorldCountry(c.code, { websiteEnabled: !c.websiteEnabled })} aria-label={`Website ${c.name}`} /></td>
                    <td><button type="button" className={`zc-switch ${c.checkoutEnabled ? 'is-on' : ''}`} onClick={() => void updateWorldCountry(c.code, { checkoutEnabled: !c.checkoutEnabled })} aria-label={`Checkout ${c.name}`} /></td>
                    <td><button type="button" className={`zc-switch ${c.shippingEnabled ? 'is-on' : ''}`} onClick={() => void updateWorldCountry(c.code, { shippingEnabled: !c.shippingEnabled })} aria-label={`Shipping ${c.name}`} /></td>
                    <td><button type="button" className={`zc-switch ${c.distributorAppsEnabled ? 'is-on' : ''}`} onClick={() => void updateWorldCountry(c.code, { distributorAppsEnabled: !c.distributorAppsEnabled })} aria-label={`Distributors ${c.name}`} /></td>
                    <td>
                      <Link href={`/admin/markets/${c.code.toLowerCase()}`} className="zc-btn zc-btn-outline zc-btn-sm">
                        Manage <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="zc-toolbar" style={{ marginTop: 18, marginBottom: 0 }}>
          <span style={{ fontSize: 12, color: '#a69d8b' }}>
            Showing {paginated.length} of {filtered.length} countries · Page {currentPage} of {totalPages}
          </span>
          <div className="zc-toolbar-group">
            <button type="button" className="zc-btn zc-btn-outline zc-btn-sm" disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </button>
            <button type="button" className="zc-btn zc-btn-outline zc-btn-sm" disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
