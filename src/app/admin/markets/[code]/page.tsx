'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  FileCheck2,
  Globe2,
  Plus,
  Save,
  ShieldAlert,
  ShoppingCart,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import type { CountryMarketStatus } from '@/lib/admin/countries-195';
import { localeOptions } from '@/lib/i18n';
import { CountryFlag } from '@/components/admin/country-flag';
import { useAdmin } from '@/components/admin/admin-context';

export default function CountryDetailPage() {
  const params = useParams<{ code: string }>();
  const {
    worldCountries,
    updateWorldCountry,
    addCountryDistributor,
    removeCountryDistributor,
    addCountryLead,
    removeCountryLead,
    addCountryDoc,
    removeCountryDoc,
    orders,
    formatMoney,
  } = useAdmin();

  const codeUpper = (params.code || '').toUpperCase();
  const idx = worldCountries.findIndex((c) => c.code === codeUpper);
  const country = idx >= 0 ? worldCountries[idx] : undefined;
  const prevCountry = idx > 0 ? worldCountries[idx - 1] : undefined;
  const nextCountry = idx >= 0 && idx < worldCountries.length - 1 ? worldCountries[idx + 1] : undefined;

  const [liveRate, setLiveRate] = useState<number | null>(null);
  const [marketStatus, setMarketStatus] = useState<CountryMarketStatus>(country?.marketStatus ?? 'prospecting');
  const [marketingStatus, setMarketingStatus] = useState<'not_started' | 'planning' | 'active' | 'paused'>(country?.marketingStatus ?? 'not_started');
  const [fxOverride, setFxOverride] = useState(country?.exchangeRateOverride ? String(country.exchangeRateOverride) : '');
  const [defaultLang, setDefaultLang] = useState(country?.defaultLanguage ?? 'en');
  const [availLangs, setAvailLangs] = useState<string[]>(country?.availableLanguages ?? ['en']);
  const [pouchPrice, setPouchPrice] = useState(country?.localPricePouch250gInr ?? 1999);
  const [jarPrice, setJarPrice] = useState(country?.localPriceJar100gInr ?? 799);
  const [taxName, setTaxName] = useState(country?.taxName ?? 'VAT');
  const [taxRatePct, setTaxRatePct] = useState(country?.taxRatePct ?? 0);
  const [customsPct, setCustomsPct] = useState(country?.customsDutyPct ?? 0);
  const [hsCode, setHsCode] = useState(country?.hsCodeDefault ?? '21013000');
  const [dutyNote, setDutyNote] = useState(country?.importDutyNote ?? '');
  const [shipBase, setShipBase] = useState(country?.shippingBaseInr ?? 1899);
  const [etaDays, setEtaDays] = useState(country?.deliveryEtaDays ?? '7–14 business days');
  const [carriersText, setCarriersText] = useState((country?.shippingCarriers ?? []).join(', '));
  const [regNotes, setRegNotes] = useState(country?.regulatoryNotes ?? '');

  // Mini form states for distributors, leads, and compliance documents
  const [distForm, setDistForm] = useState({ companyName: '', contactName: '', email: '', phone: '', role: 'distributor' as 'importer' | 'distributor' | 'retailer' });
  const [leadForm, setLeadForm] = useState({ companyName: '', contactName: '', email: '', leadType: 'b2b_buyer' as 'b2b_buyer' | 'vendor' | 'distributor_app', estimatedMonthlyUnits: 100 });
  const [docForm, setDocForm] = useState({ title: '', docType: 'import_permit', authority: '', expiresOn: '' });

  // Sync draft form when navigating prev/next
  useEffect(() => {
    if (!country) return;
    const t = window.setTimeout(() => {
      setMarketStatus(country.marketStatus);
      setMarketingStatus(country.marketingStatus);
      setFxOverride(country.exchangeRateOverride ? String(country.exchangeRateOverride) : '');
      setDefaultLang(country.defaultLanguage);
      setAvailLangs(country.availableLanguages);
      setPouchPrice(country.localPricePouch250gInr);
      setJarPrice(country.localPriceJar100gInr);
      setTaxName(country.taxName);
      setTaxRatePct(country.taxRatePct);
      setCustomsPct(country.customsDutyPct);
      setHsCode(country.hsCodeDefault);
      setDutyNote(country.importDutyNote);
      setShipBase(country.shippingBaseInr);
      setEtaDays(country.deliveryEtaDays);
      setCarriersText(country.shippingCarriers.join(', '));
      setRegNotes(country.regulatoryNotes);
    }, 0);
    return () => window.clearTimeout(t);
  }, [country]);

  // Fetch live exchange rate for this country's official currency
  useEffect(() => {
    if (!country) return;
    if (country.currencyCode === 'INR') {
      const t = window.setTimeout(() => setLiveRate(1), 0);
      return () => window.clearTimeout(t);
    }
    let cancelled = false;
    fetch('/api/exchange-rates')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { rates?: Record<string, number> } | null) => {
        if (!cancelled && d?.rates && typeof d.rates[country.currencyCode] === 'number') {
          setLiveRate(d.rates[country.currencyCode]);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [country]);

  const countryOrders = useMemo(
    () => orders.filter((o) => o.countryCode.toUpperCase() === codeUpper),
    [orders, codeUpper],
  );

  if (!country) {
    return (
      <div className="zc-card">
        <h1>Country not found</h1>
        <p style={{ color: '#a69d8b' }}>ISO code <strong>{codeUpper}</strong> is not in the 195-country sovereign directory.</p>
        <Link href="/admin/markets" className="zc-btn zc-btn-gold">
          <ArrowLeft size={14} /> Back to 195 Countries
        </Link>
      </div>
    );
  }

  const effectiveRate = fxOverride && Number(fxOverride) > 0 ? Number(fxOverride) : liveRate;
  const localPouch = effectiveRate ? (pouchPrice * effectiveRate).toFixed(country.currencyCode === 'JPY' || country.currencyCode === 'KRW' ? 0 : 2) : null;
  const localJar = effectiveRate ? (jarPrice * effectiveRate).toFixed(country.currencyCode === 'JPY' || country.currencyCode === 'KRW' ? 0 : 2) : null;
  const localShip = effectiveRate ? (shipBase * effectiveRate).toFixed(country.currencyCode === 'JPY' || country.currencyCode === 'KRW' ? 0 : 2) : null;

  async function handleSaveAll() {
    if (!country) return;
    await updateWorldCountry(country.code, {
      marketStatus,
      marketingStatus,
      exchangeRateOverride: fxOverride ? Number(fxOverride) : null,
      defaultLanguage: defaultLang,
      availableLanguages: availLangs,
      localPricePouch250gInr: Number(pouchPrice),
      localPriceJar100gInr: Number(jarPrice),
      taxName,
      taxRatePct: Number(taxRatePct),
      customsDutyPct: Number(customsPct),
      hsCodeDefault: hsCode,
      importDutyNote: dutyNote,
      shippingBaseInr: Number(shipBase),
      deliveryEtaDays: etaDays,
      shippingCarriers: carriersText.split(',').map((s) => s.trim()).filter(Boolean),
      regulatoryNotes: regNotes,
    });
  }

  function toggleLang(code: string) {
    setAvailLangs((prev) =>
      prev.includes(code) ? (prev.length > 1 ? prev.filter((l) => l !== code) : prev) : [...prev, code],
    );
  }

  async function submitDistributor(e: FormEvent) {
    e.preventDefault();
    if (!country || !distForm.companyName.trim()) return;
    await addCountryDistributor(country.code, { ...distForm, status: 'pending', notes: '' });
    setDistForm({ companyName: '', contactName: '', email: '', phone: '', role: 'distributor' });
  }

  async function submitLead(e: FormEvent) {
    e.preventDefault();
    if (!country || !leadForm.companyName.trim()) return;
    await addCountryLead(country.code, { ...leadForm, phone: '', status: 'new', notes: '' });
    setLeadForm({ companyName: '', contactName: '', email: '', leadType: 'b2b_buyer', estimatedMonthlyUnits: 100 });
  }

  async function submitDoc(e: FormEvent) {
    e.preventDefault();
    if (!country || !docForm.title.trim()) return;
    await addCountryDoc(country.code, { ...docForm, status: 'pending', notes: '' });
    setDocForm({ title: '', docType: 'import_permit', authority: '', expiresOn: '' });
  }

  return (
    <>
      {/* Top Back + Prev/Next */}
      <div className="zc-toolbar" style={{ marginBottom: 0 }}>
        <Link href="/admin/markets" className="zc-link-gold">
          <ArrowLeft size={14} /> Back to 195-Country Directory
        </Link>
        <div className="zc-toolbar-group">
          {prevCountry && (
            <Link href={`/admin/markets/${prevCountry.code.toLowerCase()}`} className="zc-btn zc-btn-outline zc-btn-sm">
              <ArrowLeft size={12} /> {prevCountry.code}
            </Link>
          )}
          {nextCountry && (
            <Link href={`/admin/markets/${nextCountry.code.toLowerCase()}`} className="zc-btn zc-btn-outline zc-btn-sm">
              {nextCountry.code} <ArrowRight size={12} />
            </Link>
          )}
        </div>
      </div>

      {/* Country Hero */}
      <section className="zc-card zc-country-hero">
        <div className="zc-country-hero-left">
          <CountryFlag code={country.code} name={country.name} width={76} height={57} />
          <div>
            <div className="zc-toolbar-group" style={{ marginBottom: 4 }}>
              <span className={`zc-badge zc-badge-${country.marketStatus}`}>{country.marketStatus.replace('_', ' ')}</span>
              <span className="zc-badge zc-badge-draft">{country.region}</span>
            </div>
            <h1 style={{ margin: 0, fontSize: 'clamp(24px, 3vw, 32px)' }}>{country.name}</h1>
            <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#a69d8b' }}>
              ISO2: <strong>{country.code}</strong> · ISO3: <strong>{country.iso3}</strong> · Currency: <strong>{country.currencyCode} ({country.currencySymbol})</strong>
            </p>
          </div>
        </div>
        <button type="button" className="zc-btn zc-btn-gold" onClick={handleSaveAll}>
          <Save size={15} /> Save Country Configuration
        </button>
      </section>

      {/* 4 Independent Super Admin Approval Switches */}
      <section className="zc-card">
        <div className="zc-card-head">
          <h2 className="zc-card-title"><ShieldAlert size={17} /> Independent Super Admin Launch Controls</h2>
        </div>
        <div className="zc-grid-4">
          {[
            { key: 'websiteEnabled' as const, label: 'Website Availability', desc: 'Show country storefront pages' },
            { key: 'checkoutEnabled' as const, label: 'Customer Checkout', desc: 'Accept live paid orders' },
            { key: 'shippingEnabled' as const, label: 'International Shipping', desc: 'Enable courier quotes' },
            { key: 'distributorAppsEnabled' as const, label: 'Distributor Applications', desc: 'Accept B2B partner leads' },
          ].map((ctrl) => (
            <div key={ctrl.key} className="zc-stock-item" style={{ justifyContent: 'space-between', padding: 14 }}>
              <div>
                <strong>{ctrl.label}</strong>
                <span style={{ fontSize: 11, color: '#a69d8b' }}>{ctrl.desc}</span>
              </div>
              <button
                type="button"
                className={`zc-switch ${country[ctrl.key] ? 'is-on' : ''}`}
                onClick={() => void updateWorldCountry(country.code, { [ctrl.key]: !country[ctrl.key] })}
                aria-label={`Toggle ${ctrl.label}`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Currency / Language / Pricing / Status */}
      <div className="zc-grid-2" style={{ alignItems: 'start' }}>
        <section className="zc-card">
          <h2 className="zc-card-title" style={{ marginBottom: 14 }}><Globe2 size={17} /> Currency, Exchange Rate &amp; Language</h2>
          <div className="zc-grid-2">
            <div className="zc-field">
              <label>Official Currency</label>
              <input className="zc-input" disabled value={`${country.currencyCode} — ${country.currencyName} (${country.currencySymbol})`} />
            </div>
            <div className="zc-field">
              <label>Live Rate (per ₹1)</label>
              <input className="zc-input" disabled value={liveRate ? `₹1 = ${liveRate.toFixed(6)} ${country.currencyCode}` : 'Fetching / unavailable'} />
            </div>
          </div>
          <div className="zc-grid-2">
            <div className="zc-field">
              <label>Manual FX Override (optional)</label>
              <input className="zc-input" type="number" step="0.000001" placeholder="Leave blank for live API" value={fxOverride} onChange={(e) => setFxOverride(e.target.value)} />
            </div>
            <div className="zc-field">
              <label>Primary Website Language</label>
              <select className="zc-select" value={defaultLang} onChange={(e) => setDefaultLang(e.target.value)}>
                {localeOptions.map((l) => (
                  <option key={l.code} value={l.code}>{l.native} ({l.label})</option>
                ))}
              </select>
            </div>
          </div>
          <div className="zc-field">
            <label>Available Storefront Languages</label>
            <div className="zc-pills">
              {localeOptions.map((l) => (
                <button
                  type="button"
                  key={l.code}
                  className={`zc-pill-btn ${availLangs.includes(l.code) ? 'is-active' : ''}`}
                  style={{ height: 27, fontSize: 10.5 }}
                  onClick={() => toggleLang(l.code)}
                >
                  {l.code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="zc-card">
          <h2 className="zc-card-title" style={{ marginBottom: 14 }}>Local Product Pricing &amp; Marketing Status</h2>
          <div className="zc-grid-2">
            <div className="zc-field">
              <label>250g Pouch Base (INR)</label>
              <input className="zc-input" type="number" value={pouchPrice} onChange={(e) => setPouchPrice(Number(e.target.value))} />
              {localPouch && <span style={{ fontSize: 11, color: '#f7d67e' }}>Local est: {country.currencySymbol} {localPouch}</span>}
            </div>
            <div className="zc-field">
              <label>100g Jar Base (INR)</label>
              <input className="zc-input" type="number" value={jarPrice} onChange={(e) => setJarPrice(Number(e.target.value))} />
              {localJar && <span style={{ fontSize: 11, color: '#f7d67e' }}>Local est: {country.currencySymbol} {localJar}</span>}
            </div>
          </div>
          <div className="zc-grid-2">
            <div className="zc-field">
              <label>Market Lifecycle Status</label>
              <select className="zc-select" value={marketStatus} onChange={(e) => setMarketStatus(e.target.value as CountryMarketStatus)}>
                <option value="prospecting">Prospecting</option>
                <option value="research">Research</option>
                <option value="compliance_pending">Compliance Pending</option>
                <option value="launch_ready">Launch Ready</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
              </select>
            </div>
            <div className="zc-field">
              <label>Sales &amp; Marketing Status</label>
              <select className="zc-select" value={marketingStatus} onChange={(e) => setMarketingStatus(e.target.value as typeof marketingStatus)}>
                <option value="not_started">Not Started</option>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
              </select>
            </div>
          </div>
        </section>
      </div>

      {/* Tax/Duties + Shipping */}
      <div className="zc-grid-2" style={{ alignItems: 'start' }}>
        <section className="zc-card">
          <h2 className="zc-card-title" style={{ marginBottom: 14 }}>Tax, Customs &amp; Duties Configuration</h2>
          <div className="zc-grid-3">
            <div className="zc-field"><label>Tax Name</label><input className="zc-input" value={taxName} onChange={(e) => setTaxName(e.target.value)} /></div>
            <div className="zc-field"><label>Tax Rate (%)</label><input className="zc-input" type="number" step="0.1" value={taxRatePct} onChange={(e) => setTaxRatePct(Number(e.target.value))} /></div>
            <div className="zc-field"><label>Customs Duty (%)</label><input className="zc-input" type="number" step="0.1" value={customsPct} onChange={(e) => setCustomsPct(Number(e.target.value))} /></div>
          </div>
          <div className="zc-field"><label>Default HS Code</label><input className="zc-input" value={hsCode} onChange={(e) => setHsCode(e.target.value)} /></div>
          <div className="zc-field"><label>Import Duty / Incoterms Note</label><textarea className="zc-textarea" value={dutyNote} onChange={(e) => setDutyNote(e.target.value)} /></div>
        </section>

        <section className="zc-card">
          <h2 className="zc-card-title" style={{ marginBottom: 14 }}><Truck size={17} /> Shipping Availability &amp; Delivery Methods</h2>
          <div className="zc-grid-2">
            <div className="zc-field">
              <label>Base Shipping Fee (INR)</label>
              <input className="zc-input" type="number" value={shipBase} onChange={(e) => setShipBase(Number(e.target.value))} />
              {localShip && <span style={{ fontSize: 11, color: '#f7d67e' }}>Local est: {country.currencySymbol} {localShip}</span>}
            </div>
            <div className="zc-field"><label>Estimated Delivery</label><input className="zc-input" value={etaDays} onChange={(e) => setEtaDays(e.target.value)} /></div>
          </div>
          <div className="zc-field"><label>Delivery Carriers (comma-separated)</label><input className="zc-input" value={carriersText} onChange={(e) => setCarriersText(e.target.value)} /></div>
          <div className="zc-field"><label>Import Regulations &amp; Notes</label><textarea className="zc-textarea" value={regNotes} onChange={(e) => setRegNotes(e.target.value)} /></div>
        </section>
      </div>

      {/* Sales Orders & Revenue */}
      <section className="zc-card">
        <div className="zc-card-head">
          <h2 className="zc-card-title"><ShoppingCart size={17} /> Sales Orders &amp; Revenue ({country.name})</h2>
          <span className="zc-badge zc-badge-draft">
            {countryOrders.length} Orders · {formatMoney(countryOrders.reduce((s, o) => s + o.amountInr, 0))}
          </span>
        </div>
        {countryOrders.length === 0 ? (
          <p style={{ fontSize: 12, color: '#a69d8b', margin: 0 }}>No orders recorded for {country.name} yet.</p>
        ) : (
          <div className="zc-table-wrap">
            <table className="zc-table">
              <thead><tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {countryOrders.map((o) => (
                  <tr key={o.id}>
                    <td><Link href={`/admin/orders/${o.id}`} className="zc-link-gold">{o.orderNumber}</Link></td>
                    <td>{o.customerName}</td>
                    <td>{formatMoney(o.amountInr)}</td>
                    <td><span className={`zc-badge zc-badge-${o.status}`}>{o.status}</span></td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Assigned Importer/Distributor + B2B Leads + Compliance Docs */}
      <div className="zc-grid-3" style={{ alignItems: 'start' }}>
        <section className="zc-card">
          <h2 className="zc-card-title" style={{ marginBottom: 12 }}><Building2 size={16} /> Importers &amp; Distributors</h2>
          <form onSubmit={submitDistributor} style={{ marginBottom: 12 }}>
            <div className="zc-field"><input className="zc-input" required placeholder="Company name" value={distForm.companyName} onChange={(e) => setDistForm((p) => ({ ...p, companyName: e.target.value }))} /></div>
            <div className="zc-grid-2">
              <div className="zc-field"><input className="zc-input" placeholder="Contact" value={distForm.contactName} onChange={(e) => setDistForm((p) => ({ ...p, contactName: e.target.value }))} /></div>
              <div className="zc-field">
                <select className="zc-select" value={distForm.role} onChange={(e) => setDistForm((p) => ({ ...p, role: e.target.value as typeof p.role }))}>
                  <option value="importer">Importer</option>
                  <option value="distributor">Distributor</option>
                  <option value="retailer">Retailer</option>
                </select>
              </div>
            </div>
            <div className="zc-field"><input className="zc-input" type="email" placeholder="Email" value={distForm.email} onChange={(e) => setDistForm((p) => ({ ...p, email: e.target.value }))} /></div>
            <button type="submit" className="zc-btn zc-btn-gold zc-btn-sm"><Plus size={13} /> Assign Partner</button>
          </form>
          <div className="zc-stack-list">
            {country.distributors.map((d) => (
              <div key={d.id} className="zc-stock-item" style={{ justifyContent: 'space-between' }}>
                <div><strong>{d.companyName}</strong><div style={{ fontSize: 11, color: '#a69d8b' }}>{d.role} · {d.email || d.contactName}</div></div>
                <button type="button" className="zc-btn zc-btn-danger zc-btn-sm" onClick={() => void removeCountryDistributor(country.code, d.id)}><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="zc-card">
          <h2 className="zc-card-title" style={{ marginBottom: 12 }}><Users size={16} /> B2B Buyers &amp; Vendor Leads</h2>
          <form onSubmit={submitLead} style={{ marginBottom: 12 }}>
            <div className="zc-field"><input className="zc-input" required placeholder="Company / Buyer name" value={leadForm.companyName} onChange={(e) => setLeadForm((p) => ({ ...p, companyName: e.target.value }))} /></div>
            <div className="zc-grid-2">
              <div className="zc-field">
                <select className="zc-select" value={leadForm.leadType} onChange={(e) => setLeadForm((p) => ({ ...p, leadType: e.target.value as typeof p.leadType }))}>
                  <option value="b2b_buyer">B2B Buyer</option>
                  <option value="vendor">Vendor</option>
                  <option value="distributor_app">Distributor App</option>
                </select>
              </div>
              <div className="zc-field"><input className="zc-input" type="number" min={0} placeholder="Est. units/mo" value={leadForm.estimatedMonthlyUnits} onChange={(e) => setLeadForm((p) => ({ ...p, estimatedMonthlyUnits: Number(e.target.value) }))} /></div>
            </div>
            <div className="zc-field"><input className="zc-input" type="email" placeholder="Email" value={leadForm.email} onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))} /></div>
            <button type="submit" className="zc-btn zc-btn-gold zc-btn-sm"><Plus size={13} /> Add Lead</button>
          </form>
          <div className="zc-stack-list">
            {country.leads.map((l) => (
              <div key={l.id} className="zc-stock-item" style={{ justifyContent: 'space-between' }}>
                <div><strong>{l.companyName}</strong><div style={{ fontSize: 11, color: '#a69d8b' }}>{l.leadType.replace('_', ' ')} · {l.estimatedMonthlyUnits} u/mo</div></div>
                <button type="button" className="zc-btn zc-btn-danger zc-btn-sm" onClick={() => void removeCountryLead(country.code, l.id)}><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="zc-card">
          <h2 className="zc-card-title" style={{ marginBottom: 12 }}><FileCheck2 size={16} /> Import Compliance Docs</h2>
          <form onSubmit={submitDoc} style={{ marginBottom: 12 }}>
            <div className="zc-field"><input className="zc-input" required placeholder="Document title (e.g. FDA Prior Notice)" value={docForm.title} onChange={(e) => setDocForm((p) => ({ ...p, title: e.target.value }))} /></div>
            <div className="zc-grid-2">
              <div className="zc-field"><input className="zc-input" placeholder="Authority" value={docForm.authority} onChange={(e) => setDocForm((p) => ({ ...p, authority: e.target.value }))} /></div>
              <div className="zc-field"><input className="zc-input" type="date" value={docForm.expiresOn} onChange={(e) => setDocForm((p) => ({ ...p, expiresOn: e.target.value }))} /></div>
            </div>
            <button type="submit" className="zc-btn zc-btn-gold zc-btn-sm"><Plus size={13} /> Add Requirement</button>
          </form>
          <div className="zc-stack-list">
            {country.complianceDocs.map((d) => (
              <div key={d.id} className="zc-stock-item" style={{ justifyContent: 'space-between' }}>
                <div><strong>{d.title}</strong><div style={{ fontSize: 11, color: '#a69d8b' }}>{d.authority} · {d.status}</div></div>
                <button type="button" className="zc-btn zc-btn-danger zc-btn-sm" onClick={() => void removeCountryDoc(country.code, d.id)}><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
