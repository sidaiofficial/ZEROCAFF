export type AdminNavItem = {
  href: string;
  label: string;
  shortLabel: string;
  iconKey:
    | 'dashboard'
    | 'products'
    | 'orders'
    | 'inventory'
    | 'customers'
    | 'markets'
    | 'shipping'
    | 'payments'
    | 'coupons'
    | 'blogs'
    | 'support'
    | 'analytics';
  badgeKey?: 'pendingOrders' | 'lowStock' | 'openTickets';
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { href: '/admin', label: 'Dashboard', shortLabel: 'Dashboard', iconKey: 'dashboard' },
  { href: '/admin/products', label: 'Products Management', shortLabel: 'Products', iconKey: 'products' },
  { href: '/admin/orders', label: 'Orders Management', shortLabel: 'Orders', iconKey: 'orders', badgeKey: 'pendingOrders' },
  { href: '/admin/inventory', label: 'Inventory Management', shortLabel: 'Inventory', iconKey: 'inventory', badgeKey: 'lowStock' },
  { href: '/admin/customers', label: 'Customers Management', shortLabel: 'Customers', iconKey: 'customers' },
  { href: '/admin/markets', label: 'International Markets', shortLabel: 'Markets', iconKey: 'markets' },
  { href: '/admin/shipping', label: 'Shipping & Delivery', shortLabel: 'Shipping', iconKey: 'shipping' },
  { href: '/admin/payments', label: 'Payments & Transactions', shortLabel: 'Payments', iconKey: 'payments' },
  { href: '/admin/coupons', label: 'Discounts & Coupons', shortLabel: 'Coupons', iconKey: 'coupons' },
  { href: '/admin/blogs', label: 'Blog Management', shortLabel: 'Blogs', iconKey: 'blogs' },
  { href: '/admin/support', label: 'Reviews & Support', shortLabel: 'Support', iconKey: 'support', badgeKey: 'openTickets' },
  { href: '/admin/analytics', label: 'Analytics & Reports', shortLabel: 'Analytics', iconKey: 'analytics' },
];
