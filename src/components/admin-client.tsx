'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Download,
  Globe2,
  LayoutDashboard,
  Mail,
  Package,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
  Truck,
  Upload,
} from 'lucide-react';
import { formatInrPaise, formatMinorAmount, type CurrencyCode } from '@/lib/currency';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

type OverviewData = {
  metrics: {
    totalOrders: number;
    openOrders: number;
    shippedOrders: number;
    revenueInrPaise: number;
    pendingCodPaise: number;
    activeProducts: number;
    lowStockCount: number;
    confirmedSubscribers: number;
    unreadMessages: number;
  };
  exchangeRates: Array<{
    currency_code: string;
    units_per_inr: number;
    source: string;
    effective_at: string;
    expires_at: string;
  }>;
  integrations: {
    resend: boolean;
    razorpay: boolean;
    webhook: boolean;
    fxCron: boolean;
  };
};

type AdminProduct = {
  id: string;
  slug: string;
  sku: string;
  name: Record<string, string>;
  subtitle: Record<string, string>;
  description: Record<string, string>;
  ingredients: Record<string, string>;
  badge: Record<string, string>;
  net_weight_g: number;
  price_inr_paise: number;
  stock_quantity: number;
  image_urls: string[];
  is_active: boolean;
  sort_order: number;
};

type AdminOrder = {
  id: string;
  order_number: string;
  email: string;
  phone: string;
  status: string;
  payment_method: string;
  payment_status: string;
  currency_code: CurrencyCode;
  total_minor: number;
  total_inr_paise: number;
  shipping_zone_code: string;
  shipping_address: Record<string, string>;
  tracking_carrier: string;
  tracking_number: string;
  created_at: string;
  order_items?: Array<{ product_name: string; quantity: number; line_total_minor: number }>;
};

type AdminZone = {
  id: string;
  code: string;
  name: string;
  countries: string[];
  base_fee_inr_paise: number;
  per_extra_250g_inr_paise: number;
  free_shipping_threshold_inr_paise: number | null;
  estimated_days_min: number;
  estimated_days_max: number;
  duties_note: string;
  cod_available: boolean;
  is_active: boolean;
};

type Subscriber = {
  id: string;
  email: string;
  locale: string;
  consent_at: string;
  confirmed_at: string | null;
  unsubscribed_at: string | null;
};

type ContactMsg = {
  id: string;
  name: string;
  email: string;
  subject: string;
  order_number: string;
  message: string;
  status: string;
  created_at: string;
};

const emptyProductForm = {
  id: '',
  slug: '',
  sku: '',
  nameEn: '',
  nameHi: '',
  subtitleEn: '',
  descriptionEn: '',
  ingredientsEn: 'Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Contains milk.',
  badgeEn: '',
  netWeightG: 250,
  priceInr: 1999,
  stockQuantity: 100,
  imageUrls: [] as string[],
  isActive: true,
  sortOrder: 10,
};

const emptyZoneForm = {
  id: '',
  code: '',
  name: '',
  countriesText: '',
  baseFeeInr: 1499,
  perExtra250gInr: 450,
  freeShippingThresholdInr: '',
  estimatedDaysMin: 5,
  estimatedDaysMax: 10,
  dutiesNote: 'Zero-rated export from India. Local import duties or VAT may apply on delivery.',
  codAvailable: false,
  isActive: true,
};

export default function AdminClient() {
  const { showToast } = useStore();
  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'shipping' | 'fx' | 'audience'>('overview');
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [zones, setZones] = useState<AdminZone[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [messages, setMessages] = useState<ContactMsg[]>([]);

  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderQuery, setOrderQuery] = useState('');
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [zoneForm, setZoneForm] = useState(emptyZoneForm);
  const [uploading, setUploading] = useState(false);
  const [syncingFx, setSyncingFx] = useState(false);
  const [statusDrafts, setStatusDrafts] = useState<Record<string, { status: string; carrier: string; tracking: string }>>({});
  const [errorBanner, setErrorBanner] = useState('');

  const loadAll = useCallback(async () => {
    setErrorBanner('');
    try {
      const [ov, pr, or, zn, sb, ms] = await Promise.all([
        fetch('/api/admin/overview'),
        fetch('/api/admin/products'),
        fetch(`/api/admin/orders?status=${encodeURIComponent(orderStatusFilter)}&q=${encodeURIComponent(orderQuery)}`),
        fetch('/api/admin/shipping-zones'),
        fetch('/api/admin/subscribers'),
        fetch('/api/admin/messages'),
      ]);
      if (ov.ok) setOverview((await ov.json()) as OverviewData);
      else {
        const j = (await ov.json().catch(() => ({}))) as { error?: string };
        setErrorBanner(j.error || 'Could not load admin dashboard.');
      }
      if (pr.ok) setProducts(((await pr.json()) as { products: AdminProduct[] }).products);
      if (or.ok) {
        const rows = ((await or.json()) as { orders: AdminOrder[] }).orders;
        setOrders(rows);
        const drafts: Record<string, { status: string; carrier: string; tracking: string }> = {};
        for (const row of rows) {
          drafts[row.id] = {
            status: row.status,
            carrier: row.tracking_carrier || '',
            tracking: row.tracking_number || '',
          };
        }
        setStatusDrafts(drafts);
      }
      if (zn.ok) setZones(((await zn.json()) as { zones: AdminZone[] }).zones);
      if (sb.ok) setSubscribers(((await sb.json()) as { subscribers: Subscriber[] }).subscribers);
      if (ms.ok) setMessages(((await ms.json()) as { messages: ContactMsg[] }).messages);
    } catch {
      setErrorBanner('Network error while loading admin data.');
    }
  }, [orderQuery, orderStatusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAll]);

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed.');
      setProductForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, data.url!] }));
      showToast('Image uploaded to Supabase Storage');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleSaveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isEdit = Boolean(productForm.id);
    const res = await fetch(
      isEdit ? `/api/admin/products/${productForm.id}` : '/api/admin/products',
      {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: productForm.slug,
          sku: productForm.sku,
          nameEn: productForm.nameEn,
          nameHi: productForm.nameHi,
          subtitleEn: productForm.subtitleEn,
          descriptionEn: productForm.descriptionEn,
          ingredientsEn: productForm.ingredientsEn,
          badgeEn: productForm.badgeEn,
          netWeightG: Number(productForm.netWeightG),
          priceInr: Number(productForm.priceInr),
          stockQuantity: Number(productForm.stockQuantity),
          imageUrls: productForm.imageUrls,
          isActive: productForm.isActive,
          sortOrder: Number(productForm.sortOrder),
        }),
      },
    );
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorBanner(data.error || 'Could not save product.');
      return;
    }
    showToast(isEdit ? 'Product updated' : 'Product created');
    setProductForm(emptyProductForm);
    void loadAll();
  }

  function startEditProduct(p: AdminProduct) {
    setProductForm({
      id: p.id,
      slug: p.slug,
      sku: p.sku,
      nameEn: p.name?.en || '',
      nameHi: p.name?.hi || '',
      subtitleEn: p.subtitle?.en || '',
      descriptionEn: p.description?.en || '',
      ingredientsEn: p.ingredients?.en || '',
      badgeEn: p.badge?.en || '',
      netWeightG: p.net_weight_g,
      priceInr: p.price_inr_paise / 100,
      stockQuantity: p.stock_quantity,
      imageUrls: p.image_urls || [],
      isActive: p.is_active,
      sortOrder: p.sort_order,
    });
  }

  async function handleDeleteProduct(id: string) {
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Product deleted');
      void loadAll();
    }
  }

  async function handleSaveOrderUpdate(orderId: string) {
    const draft = statusDrafts[orderId];
    if (!draft) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: draft.status,
        trackingCarrier: draft.carrier,
        trackingNumber: draft.tracking,
        notifyCustomer: true,
      }),
    });
    if (res.ok) {
      showToast('Order updated & customer notified');
      void loadAll();
    }
  }

  async function handleSaveZone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isEdit = Boolean(zoneForm.id);
    const countries = zoneForm.countriesText
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const res = await fetch(
      isEdit ? `/api/admin/shipping-zones/${zoneForm.id}` : '/api/admin/shipping-zones',
      {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: zoneForm.code,
          name: zoneForm.name,
          countries,
          baseFeeInr: Number(zoneForm.baseFeeInr),
          perExtra250gInr: Number(zoneForm.perExtra250gInr),
          freeShippingThresholdInr: zoneForm.freeShippingThresholdInr
            ? Number(zoneForm.freeShippingThresholdInr)
            : null,
          estimatedDaysMin: Number(zoneForm.estimatedDaysMin),
          estimatedDaysMax: Number(zoneForm.estimatedDaysMax),
          dutiesNote: zoneForm.dutiesNote,
          codAvailable: zoneForm.codAvailable,
          isActive: zoneForm.isActive,
        }),
      },
    );
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorBanner(data.error || 'Could not save shipping zone.');
      return;
    }
    showToast(isEdit ? 'Shipping zone updated' : 'Shipping zone created');
    setZoneForm(emptyZoneForm);
    void loadAll();
  }

  async function handleDeleteZone(id: string) {
    const res = await fetch(`/api/admin/shipping-zones/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Shipping zone deleted');
      void loadAll();
    }
  }

  async function handleSyncFx() {
    setSyncingFx(true);
    try {
      const res = await fetch('/api/admin/exchange-rates/sync', { method: 'POST' });
      const data = (await res.json()) as { updated?: number; error?: string };
      if (!res.ok) throw new Error(data.error || 'FX sync failed.');
      showToast(`Synced ${data.updated} live exchange rates`);
      void loadAll();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'FX sync failed.');
    } finally {
      setSyncingFx(false);
    }
  }

  async function handleUpdateMessageStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) void loadAll();
  }

  return (
    <main>
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="account-header-row">
          <div>
            <p className="eyebrow">
              <span />
              OPERATIONS CONSOLE
            </p>
            <h1 className="page-serif-title" style={{ marginBottom: 0 }}>
              ZEROCAFF <em>Admin.</em>
            </h1>
          </div>
          <div className="account-header-actions">
            <button type="button" className="button button-outline" onClick={() => void loadAll()}>
              <RefreshCw size={14} /> Refresh
            </button>
            <Link href="/" className="button button-dark">
              View store
            </Link>
          </div>
        </div>

        {errorBanner && (
          <div className="inline-notice inline-notice-error" style={{ marginTop: 18 }}>
            {errorBanner}
          </div>
        )}

        <div className="dash-tabs" style={{ marginTop: 28 }}>
          <button type="button" className={tab === 'overview' ? 'is-active' : ''} onClick={() => setTab('overview')}>
            <LayoutDashboard size={15} /> Overview
          </button>
          <button type="button" className={tab === 'products' ? 'is-active' : ''} onClick={() => setTab('products')}>
            <Package size={15} /> Products ({products.length})
          </button>
          <button type="button" className={tab === 'orders' ? 'is-active' : ''} onClick={() => setTab('orders')}>
            <ShoppingCart size={15} /> Orders ({orders.length})
          </button>
          <button type="button" className={tab === 'shipping' ? 'is-active' : ''} onClick={() => setTab('shipping')}>
            <Truck size={15} /> Shipping ({zones.length})
          </button>
          <button type="button" className={tab === 'fx' ? 'is-active' : ''} onClick={() => setTab('fx')}>
            <Globe2 size={15} /> FX Rates
          </button>
          <button type="button" className={tab === 'audience' ? 'is-active' : ''} onClick={() => setTab('audience')}>
            <Mail size={15} /> Audience ({subscribers.length})
          </button>
        </div>

        {tab === 'overview' && overview && (
          <div className="admin-overview">
            <div className="metrics-grid">
              <div className="metric-card"><span>Paid Revenue</span><strong>{formatInrPaise(overview.metrics.revenueInrPaise)}</strong></div>
              <div className="metric-card"><span>Pending COD</span><strong>{formatInrPaise(overview.metrics.pendingCodPaise)}</strong></div>
              <div className="metric-card"><span>Open Orders</span><strong>{overview.metrics.openOrders}</strong></div>
              <div className="metric-card"><span>Shipped Orders</span><strong>{overview.metrics.shippedOrders}</strong></div>
              <div className="metric-card"><span>Active Products</span><strong>{overview.metrics.activeProducts}</strong></div>
              <div className="metric-card"><span>Low Stock (≤10)</span><strong>{overview.metrics.lowStockCount}</strong></div>
              <div className="metric-card"><span>Confirmed Subscribers</span><strong>{overview.metrics.confirmedSubscribers}</strong></div>
              <div className="metric-card"><span>New Messages</span><strong>{overview.metrics.unreadMessages}</strong></div>
            </div>

            <div className="panel-card">
              <h2>Integration status</h2>
              <div className="integration-pills">
                <span className={`pill ${overview.integrations.razorpay ? 'pill-ok' : 'pill-warn'}`}>
                  Razorpay: {overview.integrations.razorpay ? 'Configured' : 'Missing keys'}
                </span>
                <span className={`pill ${overview.integrations.webhook ? 'pill-ok' : 'pill-warn'}`}>
                  Webhook Secret: {overview.integrations.webhook ? 'Configured' : 'Missing secret'}
                </span>
                <span className={`pill ${overview.integrations.resend ? 'pill-ok' : 'pill-warn'}`}>
                  Resend Email: {overview.integrations.resend ? 'Configured' : 'Missing keys'}
                </span>
                <span className={`pill ${overview.integrations.fxCron ? 'pill-ok' : 'pill-warn'}`}>
                  FX Cron Secret: {overview.integrations.fxCron ? 'Configured' : 'Missing secret'}
                </span>
              </div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="two-col-panels">
            <div className="panel-card">
              <h2>Catalog items</h2>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Weight</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.name?.en || p.slug}</strong>
                          <div className="table-sub">{p.sku}</div>
                        </td>
                        <td>{p.net_weight_g} g</td>
                        <td>{formatInrPaise(p.price_inr_paise)}</td>
                        <td>{p.stock_quantity}</td>
                        <td><span className="status-badge">{p.is_active ? 'Active' : 'Hidden'}</span></td>
                        <td className="row-actions">
                          <button type="button" className="chip-btn" onClick={() => startEditProduct(p)}>Edit</button>
                          <button type="button" className="icon-danger-btn" onClick={() => handleDeleteProduct(p.id)} aria-label="Delete product">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form className="panel-card" onSubmit={handleSaveProduct}>
              <h2>{productForm.id ? 'Edit product' : 'Add product'}</h2>
              <div className="form-row-2">
                <label className="form-field"><span>Slug *</span><input required value={productForm.slug} onChange={(e) => setProductForm((p) => ({ ...p, slug: e.target.value }))} placeholder="zerocaff-tin-200g" /></label>
                <label className="form-field"><span>SKU *</span><input required value={productForm.sku} onChange={(e) => setProductForm((p) => ({ ...p, sku: e.target.value }))} placeholder="ZC-TIN-200G" /></label>
              </div>
              <div className="form-row-2">
                <label className="form-field"><span>Name (English) *</span><input required value={productForm.nameEn} onChange={(e) => setProductForm((p) => ({ ...p, nameEn: e.target.value }))} /></label>
                <label className="form-field"><span>Name (Hindi)</span><input value={productForm.nameHi} onChange={(e) => setProductForm((p) => ({ ...p, nameHi: e.target.value }))} /></label>
              </div>
              <div className="form-row-3">
                <label className="form-field"><span>Weight (g) *</span><input type="number" min={1} required value={productForm.netWeightG} onChange={(e) => setProductForm((p) => ({ ...p, netWeightG: Number(e.target.value) }))} /></label>
                <label className="form-field"><span>Price (INR) *</span><input type="number" min={0} step="1" required value={productForm.priceInr} onChange={(e) => setProductForm((p) => ({ ...p, priceInr: Number(e.target.value) }))} /></label>
                <label className="form-field"><span>Stock *</span><input type="number" min={0} required value={productForm.stockQuantity} onChange={(e) => setProductForm((p) => ({ ...p, stockQuantity: Number(e.target.value) }))} /></label>
              </div>
              <label className="form-field"><span>Subtitle</span><input value={productForm.subtitleEn} onChange={(e) => setProductForm((p) => ({ ...p, subtitleEn: e.target.value }))} /></label>
              <label className="form-field"><span>Description</span><textarea rows={3} value={productForm.descriptionEn} onChange={(e) => setProductForm((p) => ({ ...p, descriptionEn: e.target.value }))} /></label>
              <label className="form-field"><span>Ingredients &amp; allergens</span><textarea rows={2} value={productForm.ingredientsEn} onChange={(e) => setProductForm((p) => ({ ...p, ingredientsEn: e.target.value }))} /></label>

              <div className="form-field">
                <span>Product images (Supabase Storage)</span>
                <label className="upload-btn">
                  <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload image'}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={handleImageUpload} disabled={uploading} />
                </label>
                {productForm.imageUrls.length > 0 && (
                  <div className="upload-thumbs">
                    {productForm.imageUrls.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="upload-thumb">
                        <Image src={url} alt="" fill sizes="64px" />
                        <button type="button" onClick={() => setProductForm((prev) => ({ ...prev, imageUrls: prev.imageUrls.filter((_, i) => i !== idx) }))}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="consent-label" style={{ marginBottom: 16 }}>
                <input type="checkbox" checked={productForm.isActive} onChange={(e) => setProductForm((p) => ({ ...p, isActive: e.target.checked }))} />
                <span>Visible &amp; purchasable in storefront</span>
              </label>
              <div className="row-actions">
                <button type="submit" className="button button-dark"><Plus size={14} /> {productForm.id ? 'Save changes' : 'Create product'}</button>
                {productForm.id && (
                  <button type="button" className="button button-outline" onClick={() => setProductForm(emptyProductForm)}>Cancel</button>
                )}
              </div>
            </form>
          </div>
        )}

        {tab === 'orders' && (
          <div className="panel-card">
            <div className="filter-bar">
              <input
                type="search"
                placeholder="Search order #, email, or tracking..."
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
              />
              <select value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)}>
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Fulfillment &amp; Tracking</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const draft = statusDrafts[order.id] ?? { status: order.status, carrier: '', tracking: '' };
                    return (
                      <tr key={order.id}>
                        <td>
                          <strong>{order.order_number}</strong>
                          <div className="table-sub">{new Date(order.created_at).toLocaleDateString()} · {order.shipping_zone_code}</div>
                        </td>
                        <td>
                          {order.email}
                          <div className="table-sub">{order.payment_method.toUpperCase()} ({order.payment_status})</div>
                        </td>
                        <td>
                          {(order.order_items ?? []).map((i, idx) => (
                            <div key={idx} className="table-sub">{i.product_name} × {i.quantity}</div>
                          ))}
                        </td>
                        <td>
                          <strong>{formatMinorAmount(Number(order.total_minor), order.currency_code)}</strong>
                          <div className="table-sub">{formatInrPaise(Number(order.total_inr_paise))}</div>
                        </td>
                        <td>
                          <div className="order-edit-inline">
                            <select
                              value={draft.status}
                              onChange={(e) => setStatusDrafts((p) => ({ ...p, [order.id]: { ...draft, status: e.target.value } }))}
                            >
                              {['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <input
                              placeholder="Carrier (DHL/BlueDart)"
                              value={draft.carrier}
                              onChange={(e) => setStatusDrafts((p) => ({ ...p, [order.id]: { ...draft, carrier: e.target.value } }))}
                            />
                            <input
                              placeholder="Tracking #"
                              value={draft.tracking}
                              onChange={(e) => setStatusDrafts((p) => ({ ...p, [order.id]: { ...draft, tracking: e.target.value } }))}
                            />
                          </div>
                        </td>
                        <td>
                          <button type="button" className="chip-btn" onClick={() => handleSaveOrderUpdate(order.id)}>
                            Update
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'shipping' && (
          <div className="two-col-panels">
            <div className="panel-card">
              <h2>International shipping zones</h2>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Zone</th>
                      <th>Countries</th>
                      <th>Base / +250g</th>
                      <th>Free from</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {zones.map((z) => (
                      <tr key={z.id}>
                        <td>
                          <strong>{z.name}</strong>
                          <div className="table-sub">{z.code} · {z.estimated_days_min}–{z.estimated_days_max}d {z.cod_available ? '· COD' : ''}</div>
                        </td>
                        <td>{z.countries.join(', ')}</td>
                        <td>{formatInrPaise(z.base_fee_inr_paise)} / +{formatInrPaise(z.per_extra_250g_inr_paise)}</td>
                        <td>{z.free_shipping_threshold_inr_paise ? formatInrPaise(z.free_shipping_threshold_inr_paise) : '—'}</td>
                        <td className="row-actions">
                          <button
                            type="button"
                            className="chip-btn"
                            onClick={() =>
                              setZoneForm({
                                id: z.id,
                                code: z.code,
                                name: z.name,
                                countriesText: z.countries.join(', '),
                                baseFeeInr: z.base_fee_inr_paise / 100,
                                perExtra250gInr: z.per_extra_250g_inr_paise / 100,
                                freeShippingThresholdInr: z.free_shipping_threshold_inr_paise ? String(z.free_shipping_threshold_inr_paise / 100) : '',
                                estimatedDaysMin: z.estimated_days_min,
                                estimatedDaysMax: z.estimated_days_max,
                                dutiesNote: z.duties_note,
                                codAvailable: z.cod_available,
                                isActive: z.is_active,
                              })
                            }
                          >
                            Edit
                          </button>
                          <button type="button" className="icon-danger-btn" onClick={() => handleDeleteZone(z.id)} aria-label="Delete zone">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form className="panel-card" onSubmit={handleSaveZone}>
              <h2>{zoneForm.id ? 'Edit shipping zone' : 'Add shipping zone'}</h2>
              <div className="form-row-2">
                <label className="form-field"><span>Code *</span><input required value={zoneForm.code} onChange={(e) => setZoneForm((p) => ({ ...p, code: e.target.value }))} placeholder="UK" /></label>
                <label className="form-field"><span>Name *</span><input required value={zoneForm.name} onChange={(e) => setZoneForm((p) => ({ ...p, name: e.target.value }))} placeholder="United Kingdom" /></label>
              </div>
              <label className="form-field"><span>ISO country codes (comma-separated) *</span><input required value={zoneForm.countriesText} onChange={(e) => setZoneForm((p) => ({ ...p, countriesText: e.target.value }))} placeholder="GB, IE" /></label>
              <div className="form-row-3">
                <label className="form-field"><span>Base fee (₹)</span><input type="number" min={0} value={zoneForm.baseFeeInr} onChange={(e) => setZoneForm((p) => ({ ...p, baseFeeInr: Number(e.target.value) }))} /></label>
                <label className="form-field"><span>Per +250g (₹)</span><input type="number" min={0} value={zoneForm.perExtra250gInr} onChange={(e) => setZoneForm((p) => ({ ...p, perExtra250gInr: Number(e.target.value) }))} /></label>
                <label className="form-field"><span>Free from (₹)</span><input type="number" min={0} value={zoneForm.freeShippingThresholdInr} onChange={(e) => setZoneForm((p) => ({ ...p, freeShippingThresholdInr: e.target.value }))} /></label>
              </div>
              <div className="form-row-2">
                <label className="form-field"><span>Min days</span><input type="number" min={1} value={zoneForm.estimatedDaysMin} onChange={(e) => setZoneForm((p) => ({ ...p, estimatedDaysMin: Number(e.target.value) }))} /></label>
                <label className="form-field"><span>Max days</span><input type="number" min={1} value={zoneForm.estimatedDaysMax} onChange={(e) => setZoneForm((p) => ({ ...p, estimatedDaysMax: Number(e.target.value) }))} /></label>
              </div>
              <label className="form-field"><span>Duties &amp; tax note</span><textarea rows={2} value={zoneForm.dutiesNote} onChange={(e) => setZoneForm((p) => ({ ...p, dutiesNote: e.target.value }))} /></label>
              <div className="row-actions" style={{ marginBottom: 16 }}>
                <label className="consent-label"><input type="checkbox" checked={zoneForm.codAvailable} onChange={(e) => setZoneForm((p) => ({ ...p, codAvailable: e.target.checked }))} /><span>Allow COD</span></label>
                <label className="consent-label"><input type="checkbox" checked={zoneForm.isActive} onChange={(e) => setZoneForm((p) => ({ ...p, isActive: e.target.checked }))} /><span>Active</span></label>
              </div>
              <div className="row-actions">
                <button type="submit" className="button button-dark">{zoneForm.id ? 'Save zone' : 'Create zone'}</button>
                {zoneForm.id && <button type="button" className="button button-outline" onClick={() => setZoneForm(emptyZoneForm)}>Cancel</button>}
              </div>
            </form>
          </div>
        )}

        {tab === 'fx' && overview && (
          <div className="panel-card">
            <div className="account-header-row" style={{ marginBottom: 18 }}>
              <div>
                <h2 style={{ margin: 0 }}>Exchange rates (per 1 INR)</h2>
                <p className="muted-copy" style={{ margin: '6px 0 0' }}>Automatically refreshed daily at 02:00 UTC via Vercel Cron (<code>/api/cron/fx</code>).</p>
              </div>
              <button type="button" className="button button-dark" onClick={handleSyncFx} disabled={syncingFx}>
                <RefreshCw size={14} /> {syncingFx ? 'Syncing...' : 'Sync live rates now'}
              </button>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Currency</th>
                    <th>Rate per ₹1</th>
                    <th>Source</th>
                    <th>Updated</th>
                    <th>Expires</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.exchangeRates.map((rate) => (
                    <tr key={rate.currency_code}>
                      <td><strong>{rate.currency_code}</strong></td>
                      <td>{Number(rate.units_per_inr).toFixed(6)}</td>
                      <td><span className="status-badge">{rate.source}</span></td>
                      <td>{new Date(rate.effective_at).toLocaleString()}</td>
                      <td>{new Date(rate.expires_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'audience' && (
          <div className="two-col-panels">
            <div className="panel-card">
              <div className="account-header-row" style={{ marginBottom: 16 }}>
                <h2 style={{ margin: 0 }}>Newsletter subscribers</h2>
                <a href="/api/admin/subscribers?format=csv" className="chip-btn">
                  <Download size={13} /> Export CSV
                </a>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead><tr><th>Email</th><th>Locale</th><th>Status</th></tr></thead>
                  <tbody>
                    {subscribers.map((sub) => (
                      <tr key={sub.id}>
                        <td>{sub.email}</td>
                        <td>{sub.locale.toUpperCase()}</td>
                        <td>
                          <span className="status-badge">
                            {sub.unsubscribed_at ? 'unsubscribed' : sub.confirmed_at ? 'confirmed' : 'pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="panel-card">
              <h2>Customer inquiries</h2>
              <div className="addr-list">
                {messages.length === 0 ? (
                  <p className="muted-copy">No inquiries yet.</p>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="msg-item">
                      <div className="account-header-row">
                        <strong>{msg.subject}</strong>
                        <select value={msg.status} onChange={(e) => handleUpdateMessageStatus(msg.id, e.target.value)}>
                          <option value="new">new</option>
                          <option value="in_progress">in progress</option>
                          <option value="resolved">resolved</option>
                        </select>
                      </div>
                      <div className="table-sub">
                        {msg.name} ({msg.email}){msg.order_number ? ` · Order ${msg.order_number}` : ''} · {new Date(msg.created_at).toLocaleDateString()}
                      </div>
                      <p style={{ margin: '8px 0 0', fontSize: 12, lineHeight: 1.7 }}>{msg.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
