-- =====================================================================
-- ZEROCAFF — Enterprise International Admin Panel Database Schema
-- Run AFTER supabase/schema.sql inside Supabase SQL Editor.
-- Idempotent: safe to re-run without dropping existing data.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. RBAC: Roles, Permissions & Admin Users
-- ---------------------------------------------------------------------
create table if not exists public.admin_roles (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null default '',
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  module text not null,
  description text not null default ''
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.admin_roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role_id uuid references public.admin_roles(id) on delete set null,
  two_factor_enabled boolean not null default false,
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.has_permission(p_code text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_admin()
    or exists (
      select 1
      from public.admin_users au
      join public.admin_roles ar on ar.id = au.role_id
      left join public.role_permissions rp on rp.role_id = ar.id
      left join public.permissions perm on perm.id = rp.permission_id
      where au.user_id = auth.uid()
        and au.is_active = true
        and (ar.code = 'super_admin' or perm.code = p_code)
    );
$$;

-- ---------------------------------------------------------------------
-- 2. Catalog Extensions: Categories, Variants, Images & Compliance Fields
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name jsonb not null default '{}'::jsonb,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products add column if not exists category_id uuid references public.categories(id) on delete set null;
alter table public.products add column if not exists barcode text not null default '';
alter table public.products add column if not exists status text not null default 'active' check (status in ('draft', 'active', 'out_of_stock', 'archived'));
alter table public.products add column if not exists hs_code text not null default '21013000';
alter table public.products add column if not exists country_of_origin char(2) not null default 'IN';
alter table public.products add column if not exists caffeine_content_mg numeric(6,2) not null default 0;
alter table public.products add column if not exists nutrition_info jsonb not null default '{}'::jsonb;
alter table public.products add column if not exists manufacturing_date date;
alter table public.products add column if not exists expiry_date date;
alter table public.products add column if not exists batch_number text not null default '';
alter table public.products add column if not exists seo_title text not null default '';
alter table public.products add column if not exists seo_description text not null default '';
alter table public.products add column if not exists market_prices jsonb not null default '{}'::jsonb;

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text unique not null,
  barcode text not null default '',
  title text not null,
  net_weight_g integer not null check (net_weight_g > 0),
  price_inr_paise bigint not null check (price_inr_paise >= 0),
  compare_at_inr_paise bigint,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Inventory & Warehouses
-- ---------------------------------------------------------------------
create table if not exists public.warehouses (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  city text not null,
  country_code char(2) not null default 'IN',
  address text not null default '',
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete cascade,
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  quantity_on_hand integer not null default 0 check (quantity_on_hand >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  reorder_point integer not null default 15 check (reorder_point >= 0),
  updated_at timestamptz not null default now(),
  unique (product_id, warehouse_id)
);

create table if not exists public.inventory_batches (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  warehouse_id uuid references public.warehouses(id) on delete set null,
  batch_number text not null,
  quantity integer not null check (quantity >= 0),
  manufactured_on date,
  expires_on date,
  lab_report_url text not null default '',
  status text not null default 'active' check (status in ('active', 'quarantined', 'depleted', 'expired')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. Customers & Addresses
-- ---------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  email text unique not null,
  full_name text not null default '',
  phone text not null default '',
  country_code char(2) not null default 'IN',
  preferred_locale text not null default 'en',
  preferred_currency char(3) not null default 'INR',
  total_orders integer not null default 0,
  lifetime_value_inr_paise bigint not null default 0,
  tags text[] not null default '{}',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  label text not null default 'Shipping',
  full_name text not null,
  phone text not null default '',
  line1 text not null,
  line2 text not null default '',
  city text not null,
  state text not null default '',
  postal_code text not null,
  country_code char(2) not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5. Payments, Refunds & Shipments
-- ---------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null default 'razorpay',
  provider_payment_id text,
  provider_order_id text,
  method text not null default 'card',
  currency_code char(3) not null default 'INR',
  amount_minor bigint not null check (amount_minor >= 0),
  amount_inr_paise bigint not null check (amount_inr_paise >= 0),
  status text not null check (status in ('pending', 'authorized', 'captured', 'failed', 'refunded', 'cod_due')),
  raw_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  payment_id uuid references public.payments(id) on delete set null,
  provider_refund_id text,
  amount_inr_paise bigint not null check (amount_inr_paise >= 0),
  reason text not null default '',
  status text not null default 'pending' check (status in ('pending', 'processed', 'failed')),
  processed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  warehouse_id uuid references public.warehouses(id) on delete set null,
  carrier text not null,
  tracking_number text not null default '',
  tracking_url text not null default '',
  weight_g integer not null default 0,
  shipping_cost_inr_paise bigint not null default 0,
  status text not null default 'label_created' check (status in ('label_created', 'in_transit', 'out_for_delivery', 'delivered', 'exception', 'returned')),
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6. International Markets: Countries, Languages, Currencies & Markets
-- ---------------------------------------------------------------------
create table if not exists public.languages (
  code text primary key,
  name text not null,
  native_name text not null,
  direction text not null default 'ltr' check (direction in ('ltr', 'rtl')),
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.currencies (
  code char(3) primary key,
  name text not null,
  symbol text not null,
  decimals integer not null default 2 check (decimals between 0 and 3),
  is_base boolean not null default false,
  is_active boolean not null default true,
  manual_override_rate numeric(18,8)
);

create table if not exists public.countries (
  code char(2) primary key,
  name text not null,
  flag text not null default '',
  region text not null default 'Global',
  default_currency char(3) references public.currencies(code),
  default_language text references public.languages(code),
  tax_rate_bps integer not null default 0,
  import_duty_note text not null default '',
  is_active boolean not null default true
);

create table if not exists public.markets (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  country_codes text[] not null default '{}',
  currency_code char(3) not null references public.currencies(code),
  language_code text not null references public.languages(code),
  tax_rate_bps integer not null default 0,
  tax_inclusive boolean not null default false,
  import_duty_note text not null default '',
  price_adjustment_pct numeric(6,2) not null default 0,
  shipping_zone_code text not null default 'IN',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 7. Discounts & Coupons
-- ---------------------------------------------------------------------
create table if not exists public.discounts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  discount_type text not null check (discount_type in ('percentage', 'fixed_inr', 'free_shipping')),
  value numeric(12,2) not null check (value >= 0),
  min_order_inr_paise bigint not null default 0,
  market_codes text[] not null default '{}',
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_id uuid references public.discounts(id) on delete set null,
  discount_type text not null check (discount_type in ('percentage', 'fixed_inr', 'free_shipping')),
  value numeric(12,2) not null check (value >= 0),
  min_order_inr_paise bigint not null default 0,
  max_uses integer,
  used_count integer not null default 0,
  market_codes text[] not null default '{}',
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 8. Marketing, Content, Reviews & Support
-- ---------------------------------------------------------------------
create table if not exists public.email_templates (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  subject text not null,
  html_body text not null,
  category text not null default 'transactional' check (category in ('transactional', 'marketing', 'system')),
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  customer_name text not null,
  customer_email text not null default '',
  country_code char(2) not null default 'IN',
  rating integer not null check (rating between 1 and 5),
  title text not null default '',
  body text not null,
  verified_purchase boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text unique not null,
  customer_name text not null,
  customer_email text not null,
  order_number text not null default '',
  subject text not null,
  message text not null,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed')),
  assigned_to uuid references auth.users(id) on delete set null,
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.website_content (
  id uuid primary key default gen_random_uuid(),
  section_key text unique not null,
  title text not null,
  subtitle text not null default '',
  cta_label text not null default '',
  cta_url text not null default '',
  media_url text not null default '',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 9. Compliance, Audit Logs & Store Settings
-- ---------------------------------------------------------------------
create table if not exists public.compliance_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  doc_type text not null check (doc_type in ('fssai', 'lab_caffeine_test', 'coa', 'export_iec', 'gst', 'nutrition_label', 'other')),
  product_id uuid references public.products(id) on delete set null,
  batch_number text not null default '',
  issuer text not null default '',
  file_url text not null,
  issued_on date,
  expires_on date,
  status text not null default 'valid' check (status in ('valid', 'expiring_soon', 'expired')),
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null default 'system',
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text not null default '',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 10. Row Level Security on all new admin tables
-- ---------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'admin_roles','permissions','role_permissions','admin_users','categories',
    'product_variants','product_images','warehouses','inventory','inventory_batches',
    'customers','customer_addresses','payments','refunds','shipments',
    'languages','currencies','countries','markets','discounts','coupons',
    'email_templates','reviews','support_tickets','website_content',
    'compliance_documents','audit_logs','store_settings'
  ] loop
    execute format('alter table public.%I enable row level security;', tbl);
    execute format('drop policy if exists "Admins full access on %s" on public.%I;', tbl, tbl);
    execute format('create policy "Admins full access on %s" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin());', tbl, tbl);
  end loop;
end $$;

-- Public read access for safe reference tables
drop policy if exists "Public can read active languages" on public.languages;
create policy "Public can read active languages" on public.languages for select to anon, authenticated using (is_active = true);
drop policy if exists "Public can read active currencies" on public.currencies;
create policy "Public can read active currencies" on public.currencies for select to anon, authenticated using (is_active = true);
drop policy if exists "Public can read active countries" on public.countries;
create policy "Public can read active countries" on public.countries for select to anon, authenticated using (is_active = true);
drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews" on public.reviews for select to anon, authenticated using (status = 'approved');
drop policy if exists "Public can read active website content" on public.website_content;
create policy "Public can read active website content" on public.website_content for select to anon, authenticated using (is_active = true);

-- Indexes
create index if not exists inventory_batches_product_idx on public.inventory_batches(product_id, expires_on);
create index if not exists payments_order_idx on public.payments(order_id);
create index if not exists shipments_order_idx on public.shipments(order_id);
create index if not exists reviews_product_status_idx on public.reviews(product_id, status);
create index if not exists support_tickets_status_idx on public.support_tickets(status, created_at desc);
create index if not exists audit_logs_created_idx on public.audit_logs(created_at desc);
create index if not exists compliance_documents_expiry_idx on public.compliance_documents(expires_on);

-- Compliance docs Storage bucket (private — signed URLs only for admins)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('compliance-docs', 'compliance-docs', false, 10485760, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 11. Seed foundational reference data
-- ---------------------------------------------------------------------
insert into public.admin_roles (code, name, description, is_system) values
  ('super_admin', 'Super Admin', 'Full unrestricted access across all ZEROCAFF operations.', true),
  ('operations', 'Operations Manager', 'Manage orders, inventory, warehouses, shipments, and returns.', true),
  ('catalog', 'Catalog Manager', 'Manage products, variants, pricing, compliance docs, and content.', true),
  ('marketing', 'Marketing Manager', 'Manage coupons, newsletters, email templates, and reviews.', true),
  ('support', 'Customer Support', 'Handle orders lookup, customer profiles, and support tickets.', true)
on conflict (code) do nothing;

insert into public.permissions (code, module, description) values
  ('dashboard.view', 'dashboard', 'View executive dashboard metrics'),
  ('products.manage', 'products', 'Create, edit, duplicate, and archive products'),
  ('orders.manage', 'orders', 'Update order statuses, invoices, cancellations, and refunds'),
  ('inventory.manage', 'inventory', 'Adjust stock, batches, and warehouses'),
  ('customers.manage', 'customers', 'View and update customer profiles'),
  ('markets.manage', 'markets', 'Manage international markets, FX rates, and taxes'),
  ('shipping.manage', 'shipping', 'Manage shipping zones and shipments'),
  ('payments.view', 'payments', 'Inspect payment transactions and process refunds'),
  ('coupons.manage', 'coupons', 'Create and disable discounts and coupons'),
  ('marketing.manage', 'marketing', 'Send newsletters and edit email templates'),
  ('content.manage', 'content', 'Edit homepage banners and storefront content'),
  ('support.manage', 'support', 'Moderate reviews and resolve support tickets'),
  ('analytics.view', 'analytics', 'View and export analytics reports'),
  ('compliance.manage', 'compliance', 'Upload and track lab reports and certificates'),
  ('team.manage', 'team', 'Manage admin users and role permissions'),
  ('settings.manage', 'settings', 'Edit global store settings and audit logs')
on conflict (code) do nothing;

insert into public.languages (code, name, native_name, direction, is_active, sort_order) values
  ('en', 'English', 'English', 'ltr', true, 1),
  ('hi', 'Hindi', 'हिन्दी', 'ltr', true, 2),
  ('es', 'Spanish', 'Español', 'ltr', true, 3),
  ('fr', 'French', 'Français', 'ltr', true, 4),
  ('de', 'German', 'Deutsch', 'ltr', true, 5),
  ('ar', 'Arabic', 'العربية', 'rtl', false, 6)
on conflict (code) do nothing;

insert into public.currencies (code, name, symbol, decimals, is_base, is_active) values
  ('INR', 'Indian Rupee', '₹', 2, true, true),
  ('USD', 'US Dollar', '$', 2, false, true),
  ('EUR', 'Euro', '€', 2, false, true),
  ('GBP', 'British Pound', '£', 2, false, true),
  ('AED', 'UAE Dirham', 'AED', 2, false, true),
  ('CAD', 'Canadian Dollar', 'CA$', 2, false, true),
  ('AUD', 'Australian Dollar', 'A$', 2, false, true),
  ('SGD', 'Singapore Dollar', 'S$', 2, false, true),
  ('JPY', 'Japanese Yen', '¥', 0, false, true)
on conflict (code) do nothing;

insert into public.countries (code, name, flag, region, default_currency, default_language, tax_rate_bps, import_duty_note, is_active) values
  ('IN', 'India', '🇮🇳', 'South Asia', 'INR', 'en', 500, 'MRP inclusive of GST', true),
  ('US', 'United States', '🇺🇸', 'North America', 'USD', 'en', 0, 'DAP — local sales tax/duties may apply', true),
  ('GB', 'United Kingdom', '🇬🇧', 'Europe', 'GBP', 'en', 0, 'DAP — local VAT/import duty may apply', true),
  ('AE', 'United Arab Emirates', '🇦🇪', 'Middle East', 'AED', 'en', 0, 'DAP — 5% VAT may apply on arrival', true),
  ('DE', 'Germany', '🇩🇪', 'Europe', 'EUR', 'de', 0, 'DAP — EU VAT/import duty may apply', true),
  ('FR', 'France', '🇫🇷', 'Europe', 'EUR', 'fr', 0, 'DAP — EU VAT/import duty may apply', true),
  ('ES', 'Spain', '🇪🇸', 'Europe', 'EUR', 'es', 0, 'DAP — EU VAT/import duty may apply', true),
  ('CA', 'Canada', '🇨🇦', 'North America', 'CAD', 'en', 0, 'DAP — GST/HST may apply on delivery', true),
  ('AU', 'Australia', '🇦🇺', 'Asia-Pacific', 'AUD', 'en', 0, 'DAP — GST may apply on arrival', true),
  ('SG', 'Singapore', '🇸🇬', 'Asia-Pacific', 'SGD', 'en', 0, 'DAP — GST may apply on arrival', true),
  ('JP', 'Japan', '🇯🇵', 'Asia-Pacific', 'JPY', 'en', 0, 'DAP — consumption tax may apply', true)
on conflict (code) do nothing;

insert into public.warehouses (code, name, city, country_code, address, is_default, is_active) values
  ('AGRA-HQ', 'Agra Fulfillment Center', 'Agra', 'IN', '786, Sector-16, Near Flora Colony, Sikandra, Agra 282007', true, true),
  ('DEL-EXP', 'Delhi Export Hub', 'New Delhi', 'IN', 'IGI Airport Cargo Complex, New Delhi', false, true)
on conflict (code) do nothing;

insert into public.categories (slug, name, description, sort_order) values
  ('caffeine-free-coffee', '{"en":"Caffeine-Free Coffee","hi":"कैफीन-फ्री कॉफी"}'::jsonb, 'Signature roasted chicory caffeine-free blends.', 1),
  ('tasting-packs', '{"en":"Sample & Gift Packs","hi":"सैंपल और गिफ्ट पैक"}'::jsonb, 'Discovery sizes and curated gift formats.', 2)
on conflict (slug) do nothing;

insert into public.store_settings (key, value, description) values
  ('general', '{"storeName":"ZEROCAFF","tagline":"Say No to Caffeine","supportEmail":"hello@zerocaff.in","defaultCurrency":"INR","defaultLanguage":"en","storeStatus":"active","lowStockThreshold":15}'::jsonb, 'Core store identity and operational defaults'),
  ('checkout', '{"enableIndiaCod":true,"indiaGstRateBps":500,"freeIndiaShippingPaise":199900,"requireLiveFxForForeign":true}'::jsonb, 'Checkout, tax, and FX safety settings')
on conflict (key) do nothing;
