export type AdminCurrency =
  | 'INR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'AED'
  | 'SAR'
  | 'CAD'
  | 'AUD'
  | 'NZD'
  | 'SGD'
  | 'JPY'
  | 'CNY'
  | 'KRW'
  | 'CHF'
  | 'SEK'
  | 'BRL'
  | 'TRY'
  | 'ILS'
  | 'ZAR';

export type AdminLocale =
  | 'en'
  | 'hi'
  | 'es'
  | 'fr'
  | 'de'
  | 'ar'
  | 'zh'
  | 'ja'
  | 'pt'
  | 'ru'
  | 'it'
  | 'ko'
  | 'nl'
  | 'tr'
  | 'he';

export type DateRangePreset =
  | 'today'
  | 'yesterday'
  | 'last_7d'
  | 'last_30d'
  | 'this_month'
  | 'custom';

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'paid'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'cod_due';

export type AdminProductRecord = {
  id: string;
  slug: string;
  sku: string;
  barcode: string;
  category: string;
  name: string;
  nameHi?: string;
  description: string;
  netWeightG: number;
  priceInr: number;
  compareAtInr: number | null;
  stock: number;
  lowStockThreshold: number;
  status: 'active' | 'draft' | 'out_of_stock';
  images: string[];
  ingredients: string;
  caffeineMg: number;
  hsCode: string;
  countryOfOrigin: string;
  batchNumber: string;
  manufacturingDate: string;
  expiryDate: string;
  seoTitle: string;
  seoDescription: string;
  unitsSold: number;
  revenueInr: number;
  marketPrices: Partial<Record<AdminCurrency, number>>;
};

export type AdminOrderRecord = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  countryCode: string;
  countryName: string;
  countryFlag: string;
  amountInr: number;
  displayCurrency: AdminCurrency;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  trackingCarrier: string;
  trackingNumber: string;
  shippingAddress: string;
  items: Array<{ name: string; sku: string; qty: number; unitPriceInr: number; image: string }>;
  timeline: Array<{ at: string; event: string; note: string }>;
  notes: string;
};

export type AdminCustomerRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  countryFlag: string;
  ordersCount: number;
  lifetimeValueInr: number;
  lastOrderAt: string;
  segment: 'VIP' | 'Repeat' | 'New' | 'At Risk';
  locale: AdminLocale;
  currency: AdminCurrency;
};

export type AdminWarehouse = {
  id: string;
  code: string;
  name: string;
  city: string;
  countryCode: string;
  isDefault: boolean;
  isActive: boolean;
};

export type AdminBatch = {
  id: string;
  productName: string;
  sku: string;
  batchNumber: string;
  warehouseCode: string;
  quantity: number;
  manufacturedOn: string;
  expiresOn: string;
  status: 'active' | 'quarantined' | 'expiring_soon' | 'depleted';
};

export type AdminMarketRecord = {
  code: string;
  name: string;
  flag: string;
  region: string;
  currency: AdminCurrency;
  language: AdminLocale;
  taxRatePct: number;
  taxInclusive: boolean;
  importDutyNote: string;
  shippingBaseInr: number;
  freeShippingInr: number | null;
  priceAdjustmentPct: number;
  enabled: boolean;
  sharePct: number;
};

export type AdminShippingZoneRecord = {
  id: string;
  code: string;
  name: string;
  countries: string[];
  carrier: string;
  baseFeeInr: number;
  extra250gInr: number;
  freeFromInr: number | null;
  etaDays: string;
  codAvailable: boolean;
  isActive: boolean;
};

export type AdminPaymentTx = {
  id: string;
  orderNumber: string;
  customerEmail: string;
  provider: string;
  providerPaymentId: string;
  method: string;
  currency: AdminCurrency;
  amountInr: number;
  status: PaymentStatus;
  createdAt: string;
};

export type AdminCouponRecord = {
  id: string;
  code: string;
  type: 'percentage' | 'fixed_inr' | 'free_shipping';
  value: number;
  minOrderInr: number;
  usedCount: number;
  maxUses: number | null;
  markets: string;
  expiresOn: string;
  isActive: boolean;
};

export type AdminReviewRecord = {
  id: string;
  productName: string;
  customerName: string;
  countryFlag: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
};

export type AdminTicketRecord = {
  id: string;
  ticketNumber: string;
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  subject: string;
  message: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'waiting_customer' | 'resolved';
  createdAt: string;
};

export type AdminNotification = {
  id: string;
  title: string;
  body: string;
  href: string;
  level: 'info' | 'warning' | 'success' | 'danger';
  read: boolean;
  at: string;
};

export type SystemHealthStatus = {
  supabase: { connected: boolean; schemaReady: boolean; detail: string };
  resend: { connected: boolean; detail: string };
  payments: { connected: boolean; detail: string };
  hosting: { connected: boolean; detail: string };
  shipping: { connected: boolean; detail: string };
};

export type AdminBootstrapMeta = {
  mode: 'live' | 'preview';
  isAuthenticated: boolean;
  isAdmin: boolean;
  userEmail: string;
  userName: string;
  userInitials: string;
  userRole: string;
  health: SystemHealthStatus;
  schemaMissingTables: boolean;
};
