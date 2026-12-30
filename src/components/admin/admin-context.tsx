'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  WORLD_195_COUNTRIES,
  type CountryComplianceDoc,
  type CountryDistributor,
  type CountryLead,
  type WorldCountryRecord,
} from '@/lib/admin/countries-195';
import { buildNotifications } from '@/lib/admin/metrics';
import type {
  AdminBatch,
  AdminBootstrapMeta,
  AdminCouponRecord,
  AdminCurrency,
  AdminCustomerRecord,
  AdminLocale,
  AdminMarketRecord,
  AdminNotification,
  AdminOrderRecord,
  AdminPaymentTx,
  AdminProductRecord,
  AdminReviewRecord,
  AdminShippingZoneRecord,
  AdminTicketRecord,
  AdminWarehouse,
  DateRangePreset,
  OrderStatus,
} from '@/lib/admin/types';
import {
  fallbackFxRates,
  formatMinorAmount,
  getCurrencyExponent,
  type ExchangeRateMap,
} from '@/lib/currency';
import { getCountryMeta } from '@/lib/shipping';
import { csvCell } from '@/lib/validation';

type ToastItem = { id: string; text: string; tone: 'success' | 'error' | 'info' };

type AdminContextValue = {
  meta: AdminBootstrapMeta;
  currency: AdminCurrency;
  setCurrency: (c: AdminCurrency) => void;
  locale: AdminLocale;
  setLocale: (l: AdminLocale) => void;
  dateRange: DateRangePreset;
  setDateRange: (r: DateRangePreset) => void;
  customStart: string;
  customEnd: string;
  setCustomDates: (start: string, end: string) => void;
  formatMoney: (amountInr: number, overrideCurrency?: AdminCurrency) => string;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean | ((p: boolean) => boolean)) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (v: boolean) => void;
  toasts: ToastItem[];
  notify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  exportCsv: (filename: string, headers: string[], rows: unknown[][]) => void;

  products: AdminProductRecord[];
  upsertProduct: (item: AdminProductRecord) => void;
  duplicateProduct: (id: string) => void;
  deleteProduct: (id: string) => void;

  orders: AdminOrderRecord[];
  updateOrder: (
    id: string,
    patch: Partial<Pick<AdminOrderRecord, 'status' | 'paymentStatus' | 'trackingCarrier' | 'trackingNumber' | 'notes'>>,
    note?: string,
  ) => void;

  customers: AdminCustomerRecord[];
  warehouses: AdminWarehouse[];
  batches: AdminBatch[];
  addBatch: (batch: AdminBatch) => void;
  updateBatchStatus: (id: string, status: AdminBatch['status']) => void;

  markets: AdminMarketRecord[];
  toggleMarket: (code: string) => void;
  updateMarket: (code: string, patch: Partial<AdminMarketRecord>) => void;

  worldCountries: WorldCountryRecord[];
  updateWorldCountry: (code: string, patch: Partial<WorldCountryRecord>) => Promise<void>;
  addCountryDistributor: (code: string, item: Omit<CountryDistributor, 'id'>) => Promise<void>;
  removeCountryDistributor: (code: string, id: string) => Promise<void>;
  addCountryLead: (code: string, item: Omit<CountryLead, 'id'>) => Promise<void>;
  removeCountryLead: (code: string, id: string) => Promise<void>;
  addCountryDoc: (code: string, item: Omit<CountryComplianceDoc, 'id'>) => Promise<void>;
  removeCountryDoc: (code: string, id: string) => Promise<void>;

  shippingZones: AdminShippingZoneRecord[];
  upsertShippingZone: (zone: AdminShippingZoneRecord) => void;
  deleteShippingZone: (id: string) => void;

  payments: AdminPaymentTx[];
  refundPayment: (txId: string) => void;

  coupons: AdminCouponRecord[];
  upsertCoupon: (c: AdminCouponRecord) => void;
  deleteCoupon: (id: string) => void;

  reviews: AdminReviewRecord[];
  updateReviewStatus: (id: string, status: AdminReviewRecord['status']) => void;

  tickets: AdminTicketRecord[];
  updateTicketStatus: (id: string, status: AdminTicketRecord['status']) => void;

  notifications: AdminNotification[];
  markAllNotificationsRead: () => void;
  unreadCount: number;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({
  children,
  initialMeta,
}: {
  children: ReactNode;
  initialMeta: AdminBootstrapMeta;
}) {
  const [currency, setCurrency] = useState<AdminCurrency>('INR');
  const [locale, setLocale] = useState<AdminLocale>('en');
  const [dateRange, setDateRange] = useState<DateRangePreset>('today');
  const [customStart, setCustomStart] = useState('2026-12-01');
  const [customEnd, setCustomEnd] = useState('2026-12-29');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [products, setProducts] = useState<AdminProductRecord[]>([]);
  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRecord[]>([]);
  const [warehouses, setWarehouses] = useState<AdminWarehouse[]>([]);
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [markets, setMarkets] = useState<AdminMarketRecord[]>([]);
  const [worldCountries, setWorldCountries] = useState<WorldCountryRecord[]>(WORLD_195_COUNTRIES);
  const [shippingZones, setShippingZones] = useState<AdminShippingZoneRecord[]>([]);
  const [payments, setPayments] = useState<AdminPaymentTx[]>([]);
  const [coupons, setCoupons] = useState<AdminCouponRecord[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRecord[]>([]);
  const [tickets, setTickets] = useState<AdminTicketRecord[]>([]);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [fxRates, setFxRates] = useState<ExchangeRateMap>(fallbackFxRates);

  useEffect(() => {
    let active = true;
    fetch('/api/exchange-rates')
      .then((r) => (r.ok ? r.json() : null))
      .then((snap: { rates?: ExchangeRateMap } | null) => {
        if (active && snap?.rates) setFxRates(snap.rates);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialMeta.mode !== 'live' || !initialMeta.isAdmin) return;
    let active = true;
    Promise.all([
      fetch('/api/admin/products').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/orders').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/countries').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/live-data').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([prodJson, ordJson, cJson, liveJson]) => {
        if (!active) return;
        if (cJson?.countries?.length === 195) {
          setWorldCountries(cJson.countries as WorldCountryRecord[]);
        }

        const mappedOrders: AdminOrderRecord[] = Array.isArray(ordJson?.orders)
          ? ordJson.orders.map((o: Record<string, unknown>) => {
              const addr = (o.shipping_address as Record<string, string>) || {};
              const cc = String(addr.countryCode || 'IN').toUpperCase();
              const cMeta = getCountryMeta(cc);
              const rawItems = Array.isArray(o.order_items)
                ? (o.order_items as Array<Record<string, unknown>>)
                : [];
              return {
                id: String(o.id),
                orderNumber: String(o.order_number || o.id),
                customerName: String(addr.fullName || o.email || ''),
                customerEmail: String(o.email || ''),
                customerPhone: String(o.phone || ''),
                countryCode: cc,
                countryName: cMeta?.name || cc,
                countryFlag: cMeta?.flag || '🌍',
                amountInr: Number(o.total_inr_paise || 0) / 100,
                displayCurrency: String(o.currency_code || 'INR') as AdminCurrency,
                paymentMethod: o.payment_method === 'cod' ? 'cod' : 'razorpay',
                paymentStatus: (o.payment_status as AdminOrderRecord['paymentStatus']) || 'pending',
                status: (o.status as OrderStatus) || 'pending',
                createdAt: String(o.created_at),
                trackingCarrier: String(o.tracking_carrier || ''),
                trackingNumber: String(o.tracking_number || ''),
                shippingAddress: [addr.line1, addr.line2, addr.city, addr.state, addr.postalCode, cMeta?.name || cc]
                  .filter(Boolean)
                  .join(', '),
                items: rawItems.map((it) => ({
                  name: String(it.product_name || ''),
                  sku: String(it.product_slug || ''),
                  qty: Number(it.quantity || 0),
                  unitPriceInr: Number(it.unit_price_inr_paise || 0) / 100,
                  image: String(it.product_slug || '').includes('jar')
                    ? '/images/zerocaff-jar-100g.webp'
                    : '/images/zerocaff-pouch-front.webp',
                })),
                timeline: [],
                notes: String(o.notes || ''),
              };
            })
          : [];
        setOrders(mappedOrders);

        // Compute real units sold and revenue per product slug from non-cancelled orders
        const salesBySlug = new Map<string, { units: number; revInr: number }>();
        for (const o of mappedOrders) {
          if (o.status === 'cancelled' || o.status === 'refunded') continue;
          for (const it of o.items) {
            const cur = salesBySlug.get(it.sku) ?? { units: 0, revInr: 0 };
            cur.units += it.qty;
            cur.revInr += it.unitPriceInr * it.qty;
            salesBySlug.set(it.sku, cur);
          }
        }

        if (Array.isArray(prodJson?.products)) {
          setProducts(
            prodJson.products.map((p: Record<string, unknown>) => {
              const slug = String(p.slug);
              const stats = salesBySlug.get(slug);
              return {
                id: String(p.id),
                slug,
                sku: String(p.sku || slug),
                barcode: String(p.barcode || ''),
                category: 'Caffeine-Free Coffee',
                name: String((p.name as Record<string, string>)?.en || slug),
                nameHi: String((p.name as Record<string, string>)?.hi || ''),
                description: String((p.description as Record<string, string>)?.en || ''),
                netWeightG: Number(p.net_weight_g || 250),
                priceInr: Number(p.price_inr_paise || 0) / 100,
                compareAtInr: p.compare_at_inr_paise ? Number(p.compare_at_inr_paise) / 100 : null,
                stock: Number(p.stock_quantity || 0),
                lowStockThreshold: 15,
                status: p.is_active ? (Number(p.stock_quantity) > 0 ? 'active' : 'out_of_stock') : 'draft',
                images: Array.isArray(p.image_urls) ? (p.image_urls as string[]) : ['/images/zerocaff-pouch-front.webp'],
                ingredients: String((p.ingredients as Record<string, string>)?.en || ''),
                caffeineMg: Number(p.caffeine_content_mg || 0),
                hsCode: String(p.hs_code || '21013000'),
                countryOfOrigin: String(p.country_of_origin || 'IN'),
                batchNumber: String(p.batch_number || ''),
                manufacturingDate: String(p.manufacturing_date || ''),
                expiryDate: String(p.expiry_date || ''),
                seoTitle: String(p.seo_title || ''),
                seoDescription: String(p.seo_description || ''),
                unitsSold: stats?.units ?? 0,
                revenueInr: stats?.revInr ?? 0,
                marketPrices: {},
              };
            }),
          );
        }

        if (liveJson) {
          if (Array.isArray(liveJson.customers)) setCustomers(liveJson.customers as AdminCustomerRecord[]);
          if (Array.isArray(liveJson.warehouses)) setWarehouses(liveJson.warehouses as AdminWarehouse[]);
          if (Array.isArray(liveJson.batches)) setBatches(liveJson.batches as AdminBatch[]);
          if (Array.isArray(liveJson.markets)) setMarkets(liveJson.markets as AdminMarketRecord[]);
          if (Array.isArray(liveJson.shippingZones)) setShippingZones(liveJson.shippingZones as AdminShippingZoneRecord[]);
          if (Array.isArray(liveJson.payments)) setPayments(liveJson.payments as AdminPaymentTx[]);
          if (Array.isArray(liveJson.coupons)) setCoupons(liveJson.coupons as AdminCouponRecord[]);
          if (Array.isArray(liveJson.reviews)) setReviews(liveJson.reviews as AdminReviewRecord[]);
          if (Array.isArray(liveJson.tickets)) setTickets(liveJson.tickets as AdminTicketRecord[]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialMeta.isAdmin, initialMeta.mode]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileNavOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const notify = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const formatMoney = useCallback(
    (amountInr: number, overrideCurrency?: AdminCurrency) => {
      const target = overrideCurrency || currency;
      const rate = target === 'INR' ? 1 : (fxRates[target] ?? fallbackFxRates[target]);
      const decimals = getCurrencyExponent(target);
      const minor = Math.round(amountInr * rate * Math.pow(10, decimals));
      return formatMinorAmount(minor, target);
    },
    [currency, fxRates],
  );

  const exportCsv = useCallback(
    (filename: string, headers: string[], rows: unknown[][]) => {
      const csv = [
        headers.map(csvCell).join(','),
        ...rows.map((r) => r.map(csvCell).join(',')),
      ].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify(`Exported ${filename}`);
    },
    [notify],
  );

  const upsertProduct = useCallback(
    (item: AdminProductRecord) => {
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === item.id);
        return exists ? prev.map((p) => (p.id === item.id ? item : p)) : [item, ...prev];
      });
      notify(`Saved ${item.name}`);
    },
    [notify],
  );

  const duplicateProduct = useCallback(
    (id: string) => {
      setProducts((prev) => {
        const found = prev.find((p) => p.id === id);
        if (!found) return prev;
        const copy: AdminProductRecord = {
          ...found,
          id: `prod-${crypto.randomUUID()}`,
          slug: `${found.slug}-copy`,
          sku: `${found.sku}-COPY`,
          name: `${found.name} (Copy)`,
          status: 'draft',
          unitsSold: 0,
          revenueInr: 0,
        };
        notify(`Duplicated ${found.name}`);
        return [copy, ...prev];
      });
    },
    [notify],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify('Product removed', 'info');
    },
    [notify],
  );

  const updateOrder = useCallback(
    (
      id: string,
      patch: Partial<Pick<AdminOrderRecord, 'status' | 'paymentStatus' | 'trackingCarrier' | 'trackingNumber' | 'notes'>>,
      note?: string,
    ) => {
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== id) return order;
          return {
            ...order,
            ...patch,
            timeline: [
              {
                at: new Date().toISOString(),
                event: patch.status ? `Status → ${patch.status}` : 'Order updated',
                note: note || `Updated by ${initialMeta.userName}`,
              },
              ...order.timeline,
            ],
          };
        }),
      );
      notify('Order updated');
    },
    [initialMeta.userName, notify],
  );

  const addBatch = useCallback(
    (batch: AdminBatch) => {
      setBatches((prev) => [batch, ...prev]);
      notify(`Added batch ${batch.batchNumber}`);
    },
    [notify],
  );

  const updateBatchStatus = useCallback(
    (id: string, status: AdminBatch['status']) => {
      setBatches((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      notify('Batch status updated');
    },
    [notify],
  );

  const toggleMarket = useCallback(
    (code: string) => {
      setMarkets((prev) =>
        prev.map((m) => (m.code === code ? { ...m, enabled: !m.enabled } : m)),
      );
      notify(`Updated ${code} availability`);
    },
    [notify],
  );

  const updateMarket = useCallback(
    (code: string, patch: Partial<AdminMarketRecord>) => {
      setMarkets((prev) => prev.map((m) => (m.code === code ? { ...m, ...patch } : m)));
      notify(`Saved ${code} market settings`);
    },
    [notify],
  );

  const updateWorldCountry = useCallback(
    async (code: string, patch: Partial<WorldCountryRecord>) => {
      const upper = code.toUpperCase();
      setWorldCountries((prev) =>
        prev.map((c) => (c.code === upper ? { ...c, ...patch } : c)),
      );
      if (initialMeta.mode === 'live' && initialMeta.isAdmin) {
        try {
          const res = await fetch(`/api/admin/countries/${upper}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch),
          });
          if (!res.ok) {
            const j = (await res.json().catch(() => ({}))) as { error?: string };
            notify(j.error || 'Could not persist country update to Supabase', 'error');
            return;
          }
          notify(`Saved ${upper} to Supabase`);
          return;
        } catch {
          notify('Network error saving country', 'error');
          return;
        }
      }
      notify(`Updated ${upper} (preview state)`);
    },
    [initialMeta.isAdmin, initialMeta.mode, notify],
  );

  const addCountryDistributor = useCallback(
    async (code: string, item: Omit<CountryDistributor, 'id'>) => {
      const upper = code.toUpperCase();
      let newId = `dist-${crypto.randomUUID()}`;
      if (initialMeta.mode === 'live' && initialMeta.isAdmin) {
        const res = await fetch(`/api/admin/countries/${upper}/relations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'distributor', payload: item }),
        });
        if (res.ok) {
          const j = (await res.json()) as { item?: { id: string } };
          if (j.item?.id) newId = j.item.id;
        }
      }
      setWorldCountries((prev) =>
        prev.map((c) =>
          c.code === upper
            ? { ...c, distributors: [{ ...item, id: newId }, ...c.distributors] }
            : c,
        ),
      );
      notify('Added importer / distributor');
    },
    [initialMeta.isAdmin, initialMeta.mode, notify],
  );

  const removeCountryDistributor = useCallback(
    async (code: string, id: string) => {
      const upper = code.toUpperCase();
      setWorldCountries((prev) =>
        prev.map((c) =>
          c.code === upper
            ? { ...c, distributors: c.distributors.filter((d) => d.id !== id) }
            : c,
        ),
      );
      if (initialMeta.mode === 'live' && initialMeta.isAdmin) {
        await fetch(`/api/admin/countries/${upper}/relations?kind=distributor&id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }).catch(() => {});
      }
      notify('Removed distributor', 'info');
    },
    [initialMeta.isAdmin, initialMeta.mode, notify],
  );

  const addCountryLead = useCallback(
    async (code: string, item: Omit<CountryLead, 'id'>) => {
      const upper = code.toUpperCase();
      let newId = `lead-${crypto.randomUUID()}`;
      if (initialMeta.mode === 'live' && initialMeta.isAdmin) {
        const res = await fetch(`/api/admin/countries/${upper}/relations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'lead', payload: item }),
        });
        if (res.ok) {
          const j = (await res.json()) as { item?: { id: string } };
          if (j.item?.id) newId = j.item.id;
        }
      }
      setWorldCountries((prev) =>
        prev.map((c) =>
          c.code === upper ? { ...c, leads: [{ ...item, id: newId }, ...c.leads] } : c,
        ),
      );
      notify('Added B2B / vendor lead');
    },
    [initialMeta.isAdmin, initialMeta.mode, notify],
  );

  const removeCountryLead = useCallback(
    async (code: string, id: string) => {
      const upper = code.toUpperCase();
      setWorldCountries((prev) =>
        prev.map((c) =>
          c.code === upper ? { ...c, leads: c.leads.filter((l) => l.id !== id) } : c,
        ),
      );
      if (initialMeta.mode === 'live' && initialMeta.isAdmin) {
        await fetch(`/api/admin/countries/${upper}/relations?kind=lead&id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }).catch(() => {});
      }
      notify('Removed lead', 'info');
    },
    [initialMeta.isAdmin, initialMeta.mode, notify],
  );

  const addCountryDoc = useCallback(
    async (code: string, item: Omit<CountryComplianceDoc, 'id'>) => {
      const upper = code.toUpperCase();
      let newId = `cdoc-${crypto.randomUUID()}`;
      if (initialMeta.mode === 'live' && initialMeta.isAdmin) {
        const res = await fetch(`/api/admin/countries/${upper}/relations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'compliance', payload: item }),
        });
        if (res.ok) {
          const j = (await res.json()) as { item?: { id: string } };
          if (j.item?.id) newId = j.item.id;
        }
      }
      setWorldCountries((prev) =>
        prev.map((c) =>
          c.code === upper
            ? { ...c, complianceDocs: [{ ...item, id: newId }, ...c.complianceDocs] }
            : c,
        ),
      );
      notify('Added compliance document');
    },
    [initialMeta.isAdmin, initialMeta.mode, notify],
  );

  const removeCountryDoc = useCallback(
    async (code: string, id: string) => {
      const upper = code.toUpperCase();
      setWorldCountries((prev) =>
        prev.map((c) =>
          c.code === upper
            ? { ...c, complianceDocs: c.complianceDocs.filter((d) => d.id !== id) }
            : c,
        ),
      );
      if (initialMeta.mode === 'live' && initialMeta.isAdmin) {
        await fetch(`/api/admin/countries/${upper}/relations?kind=compliance&id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }).catch(() => {});
      }
      notify('Removed compliance document', 'info');
    },
    [initialMeta.isAdmin, initialMeta.mode, notify],
  );

  const upsertShippingZone = useCallback(
    (zone: AdminShippingZoneRecord) => {
      setShippingZones((prev) =>
        prev.some((z) => z.id === zone.id)
          ? prev.map((z) => (z.id === zone.id ? zone : z))
          : [zone, ...prev],
      );
      notify(`Saved zone ${zone.name}`);
    },
    [notify],
  );

  const deleteShippingZone = useCallback(
    (id: string) => {
      setShippingZones((prev) => prev.filter((z) => z.id !== id));
      notify('Shipping zone removed', 'info');
    },
    [notify],
  );

  const refundPayment = useCallback(
    (txId: string) => {
      setPayments((prev) =>
        prev.map((tx) => (tx.id === txId ? { ...tx, status: 'refunded' } : tx)),
      );
      notify('Refund initiated', 'info');
    },
    [notify],
  );

  const upsertCoupon = useCallback(
    (c: AdminCouponRecord) => {
      setCoupons((prev) =>
        prev.some((item) => item.id === c.id)
          ? prev.map((item) => (item.id === c.id ? c : item))
          : [c, ...prev],
      );
      notify(`Saved coupon ${c.code}`);
    },
    [notify],
  );

  const deleteCoupon = useCallback(
    (id: string) => {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      notify('Coupon removed', 'info');
    },
    [notify],
  );

  const updateReviewStatus = useCallback(
    (id: string, status: AdminReviewRecord['status']) => {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      notify(`Review ${status}`);
    },
    [notify],
  );

  const updateTicketStatus = useCallback(
    (id: string, status: AdminTicketRecord['status']) => {
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      notify(`Ticket marked ${status.replace('_', ' ')}`);
    },
    [notify],
  );

  const notifications = useMemo<AdminNotification[]>(
    () =>
      buildNotifications(orders, products, tickets).map((n) => ({
        ...n,
        read: notificationsRead,
      })),
    [notificationsRead, orders, products, tickets],
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotificationsRead(true);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<AdminContextValue>(
    () => ({
      meta: initialMeta,
      currency,
      setCurrency,
      locale,
      setLocale,
      dateRange,
      setDateRange,
      customStart,
      customEnd,
      setCustomDates: (s, e) => {
        setCustomStart(s);
        setCustomEnd(e);
      },
      formatMoney,
      searchOpen,
      setSearchOpen,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileNavOpen,
      setMobileNavOpen,
      toasts,
      notify,
      exportCsv,
      products,
      upsertProduct,
      duplicateProduct,
      deleteProduct,
      orders,
      updateOrder,
      customers,
      warehouses,
      batches,
      addBatch,
      updateBatchStatus,
      markets,
      toggleMarket,
      updateMarket,
      worldCountries,
      updateWorldCountry,
      addCountryDistributor,
      removeCountryDistributor,
      addCountryLead,
      removeCountryLead,
      addCountryDoc,
      removeCountryDoc,
      shippingZones,
      upsertShippingZone,
      deleteShippingZone,
      payments,
      refundPayment,
      coupons,
      upsertCoupon,
      deleteCoupon,
      reviews,
      updateReviewStatus,
      tickets,
      updateTicketStatus,
      notifications,
      markAllNotificationsRead,
      unreadCount,
    }),
    [
      initialMeta,
      currency,
      locale,
      dateRange,
      customStart,
      customEnd,
      formatMoney,
      searchOpen,
      sidebarCollapsed,
      mobileNavOpen,
      toasts,
      notify,
      exportCsv,
      products,
      upsertProduct,
      duplicateProduct,
      deleteProduct,
      orders,
      updateOrder,
      customers,
      warehouses,
      batches,
      addBatch,
      updateBatchStatus,
      markets,
      toggleMarket,
      updateMarket,
      worldCountries,
      updateWorldCountry,
      addCountryDistributor,
      removeCountryDistributor,
      addCountryLead,
      removeCountryLead,
      addCountryDoc,
      removeCountryDoc,
      shippingZones,
      upsertShippingZone,
      deleteShippingZone,
      payments,
      refundPayment,
      coupons,
      upsertCoupon,
      deleteCoupon,
      reviews,
      updateReviewStatus,
      tickets,
      updateTicketStatus,
      notifications,
      markAllNotificationsRead,
      unreadCount,
    ],
  );

  return (
    <AdminContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div className="zc-toast-stack" role="status" aria-live="polite">
          {toasts.map((item) => (
            <div key={item.id} className={`zc-toast zc-toast-${item.tone}`}>
              {item.text}
            </div>
          ))}
        </div>
      )}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
