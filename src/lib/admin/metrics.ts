import type {
  AdminNotification,
  AdminOrderRecord,
  AdminProductRecord,
  AdminTicketRecord,
  DateRangePreset,
} from '@/lib/admin/types';

export type KpiSummary = {
  revenue: number;
  orders: number;
  pending: number;
  completed: number;
  cancelled: number;
  revDelta: number | null;
  ordDelta: number | null;
  pendDelta: number | null;
  compDelta: number | null;
  cancDelta: number | null;
};

export type SalesPoint = {
  label: string;
  revenue: number;
  orders: number;
};

export type CountrySalesRow = {
  code: string;
  name: string;
  flag: string;
  share: number;
  orders: number;
  revenueInr: number;
  lon: number;
  lat: number;
};

const COUNTRY_COORDS: Record<string, [number, number]> = {
  IN: [78.96, 20.59],
  US: [-98.58, 39.83],
  GB: [-2.24, 54.0],
  AE: [54.0, 24.0],
  DE: [10.45, 51.17],
  FR: [2.21, 46.23],
  ES: [-3.75, 40.46],
  IT: [12.57, 41.87],
  NL: [5.29, 52.13],
  BE: [4.47, 50.5],
  CH: [8.23, 46.82],
  AT: [14.55, 47.52],
  SE: [18.64, 60.13],
  NO: [8.47, 60.47],
  DK: [9.5, 56.26],
  FI: [25.75, 61.92],
  PL: [19.15, 51.92],
  PT: [-8.22, 39.4],
  IE: [-8.24, 53.41],
  TR: [35.24, 38.96],
  RU: [105.32, 61.52],
  CA: [-106.35, 56.13],
  MX: [-102.55, 23.63],
  BR: [-51.93, -14.24],
  AR: [-63.62, -38.42],
  AU: [133.78, -25.27],
  NZ: [174.89, -40.9],
  SG: [103.82, 1.35],
  MY: [101.98, 4.21],
  TH: [100.99, 15.87],
  ID: [113.92, -0.79],
  PH: [121.77, 12.88],
  VN: [108.28, 14.06],
  JP: [138.25, 36.2],
  KR: [127.77, 35.91],
  CN: [104.2, 35.86],
  SA: [45.08, 23.89],
  QA: [51.18, 25.35],
  KW: [47.48, 29.31],
  OM: [55.98, 21.47],
  BH: [50.56, 26.07],
  IL: [34.85, 31.05],
  EG: [30.8, 26.82],
  ZA: [22.94, -30.56],
  NG: [8.68, 9.08],
  KE: [37.91, -0.02],
  PK: [69.35, 30.38],
  BD: [90.36, 23.68],
  NP: [84.12, 28.39],
  LK: [80.77, 7.87],
};

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function pctDelta(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function isRevenueOrder(o: AdminOrderRecord): boolean {
  return o.status !== 'cancelled' && o.status !== 'refunded';
}

function getDateWindow(
  preset: DateRangePreset,
  customStart: string,
  customEnd: string,
): { start: Date; end: Date; prevStart: Date; prevEnd: Date } {
  const now = new Date();
  const today = startOfDay(now);
  const tomorrow = new Date(today.getTime() + 86400000);

  if (preset === 'today') {
    const prevStart = new Date(today.getTime() - 86400000);
    return { start: today, end: tomorrow, prevStart, prevEnd: today };
  }
  if (preset === 'yesterday') {
    const yStart = new Date(today.getTime() - 86400000);
    const prevStart = new Date(yStart.getTime() - 86400000);
    return { start: yStart, end: today, prevStart, prevEnd: yStart };
  }
  if (preset === 'last_7d') {
    const start = new Date(today.getTime() - 6 * 86400000);
    const prevStart = new Date(start.getTime() - 7 * 86400000);
    return { start, end: tomorrow, prevStart, prevEnd: start };
  }
  if (preset === 'last_30d') {
    const start = new Date(today.getTime() - 29 * 86400000);
    const prevStart = new Date(start.getTime() - 30 * 86400000);
    return { start, end: tomorrow, prevStart, prevEnd: start };
  }
  if (preset === 'this_month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return { start, end: tomorrow, prevStart, prevEnd: start };
  }
  const s = new Date(`${customStart}T00:00:00`);
  const e = new Date(`${customEnd}T23:59:59.999`);
  const safeStart = Number.isNaN(s.getTime()) ? new Date(today.getTime() - 29 * 86400000) : s;
  const safeEnd = Number.isNaN(e.getTime()) ? tomorrow : e;
  const span = Math.max(86400000, safeEnd.getTime() - safeStart.getTime());
  return {
    start: safeStart,
    end: safeEnd,
    prevStart: new Date(safeStart.getTime() - span),
    prevEnd: safeStart,
  };
}

function summarize(orders: AdminOrderRecord[]) {
  const revenue = orders.filter(isRevenueOrder).reduce((s, o) => s + o.amountInr, 0);
  const pending = orders.filter((o) => o.status === 'pending' || o.status === 'processing').length;
  const completed = orders.filter((o) => o.status === 'delivered').length;
  const cancelled = orders.filter((o) => o.status === 'cancelled' || o.status === 'refunded').length;
  return { revenue, orders: orders.length, pending, completed, cancelled };
}

export function computeKpiSummary(
  orders: AdminOrderRecord[],
  preset: DateRangePreset,
  customStart: string,
  customEnd: string,
): KpiSummary {
  const win = getDateWindow(preset, customStart, customEnd);
  const currentOrders = orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= win.start.getTime() && t < win.end.getTime();
  });
  const prevOrders = orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= win.prevStart.getTime() && t < win.prevEnd.getTime();
  });

  const cur = summarize(currentOrders);
  const prev = summarize(prevOrders);
  return {
    ...cur,
    revDelta: pctDelta(cur.revenue, prev.revenue),
    ordDelta: pctDelta(cur.orders, prev.orders),
    pendDelta: pctDelta(cur.pending, prev.pending),
    compDelta: pctDelta(cur.completed, prev.completed),
    cancDelta: pctDelta(cur.cancelled, prev.cancelled),
  };
}

export function buildSalesSeries(
  orders: AdminOrderRecord[],
  granularity: 'daily' | 'weekly' | 'monthly',
): SalesPoint[] {
  const now = new Date();
  const buckets: Array<{ label: string; start: number; end: number; revenue: number; orders: number }> = [];

  if (granularity === 'daily') {
    const today = startOfDay(now);
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(today.getTime() - i * 86400000);
      buckets.push({
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        start: d.getTime(),
        end: d.getTime() + 86400000,
        revenue: 0,
        orders: 0,
      });
    }
  } else if (granularity === 'weekly') {
    const today = startOfDay(now);
    for (let w = 3; w >= 0; w -= 1) {
      const end = today.getTime() + 86400000 - w * 7 * 86400000;
      const start = end - 7 * 86400000;
      buckets.push({ label: `W${4 - w}`, start, end, revenue: 0, orders: 0 });
    }
  } else {
    for (let m = 5; m >= 0; m -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const next = new Date(now.getFullYear(), now.getMonth() - m + 1, 1);
      buckets.push({
        label: d.toLocaleDateString('en-US', { month: 'short' }),
        start: d.getTime(),
        end: next.getTime(),
        revenue: 0,
        orders: 0,
      });
    }
  }

  for (const order of orders) {
    const t = new Date(order.createdAt).getTime();
    const bucket = buckets.find((b) => t >= b.start && t < b.end);
    if (!bucket) continue;
    bucket.orders += 1;
    if (isRevenueOrder(order)) bucket.revenue += order.amountInr;
  }

  return buckets.map(({ label, revenue, orders: count }) => ({ label, revenue, orders: count }));
}

export function buildCountrySales(orders: AdminOrderRecord[]): CountrySalesRow[] {
  const validOrders = orders.filter(isRevenueOrder);
  const totalRev = validOrders.reduce((s, o) => s + o.amountInr, 0);
  const byCountry = new Map<string, { code: string; name: string; flag: string; orders: number; revenueInr: number }>();

  for (const o of validOrders) {
    const code = o.countryCode.toUpperCase();
    const cur = byCountry.get(code) ?? {
      code,
      name: o.countryName || code,
      flag: o.countryFlag || '🌍',
      orders: 0,
      revenueInr: 0,
    };
    cur.orders += 1;
    cur.revenueInr += o.amountInr;
    byCountry.set(code, cur);
  }

  const sorted = [...byCountry.values()].sort((a, b) => b.revenueInr - a.revenueInr);
  return sorted.slice(0, 8).map((row) => {
    const coords = COUNTRY_COORDS[row.code] ?? [0, 20];
    return {
      ...row,
      share: totalRev > 0 ? Number(((row.revenueInr / totalRev) * 100).toFixed(1)) : 0,
      lon: coords[0],
      lat: coords[1],
    };
  });
}

export function buildNotifications(
  orders: AdminOrderRecord[],
  products: AdminProductRecord[],
  tickets: AdminTicketRecord[],
): AdminNotification[] {
  const items: AdminNotification[] = [];

  for (const p of products) {
    if (p.status !== 'draft' && p.stock <= p.lowStockThreshold) {
      items.push({
        id: `stock-${p.id}`,
        title: `Low stock: ${p.name}`,
        body: `${p.stock} units remaining (${p.sku}).`,
        href: '/admin/inventory',
        level: p.stock <= 5 ? 'danger' : 'warning',
        read: false,
        at: 'Live',
      });
    }
  }

  for (const o of orders.filter((o) => o.status === 'pending' || o.status === 'processing').slice(0, 3)) {
    items.push({
      id: `order-${o.id}`,
      title: `Order ${o.orderNumber} (${o.status})`,
      body: `${o.customerName} (${o.countryCode}) · ₹${Math.round(o.amountInr).toLocaleString('en-IN')}`,
      href: `/admin/orders/${o.id}`,
      level: 'success',
      read: false,
      at: new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
  }

  for (const t of tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').slice(0, 3)) {
    items.push({
      id: `ticket-${t.id}`,
      title: `${t.ticketNumber}: ${t.subject}`,
      body: `${t.customerName} (${t.priority} priority)`,
      href: '/admin/support',
      level: t.priority === 'urgent' || t.priority === 'high' ? 'danger' : 'warning',
      read: false,
      at: new Date(t.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
  }

  return items;
}
