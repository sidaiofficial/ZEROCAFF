-- ZEROCAFF production-ready database schema for Supabase (Postgres).
-- Run this entire file in the Supabase SQL Editor (idempotent: safe to re-run).
-- After creating your account via /account, promote yourself to admin with:
--   update public.profiles set role = 'admin' where email = 'you@yourdomain.com';

create extension if not exists pgcrypto;

-- Shared trigger helper to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- User profiles linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  preferred_locale text not null default 'en' check (char_length(preferred_locale) between 2 and 10),
  preferred_currency char(3) not null default 'INR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Prevent non-service-role callers from self-escalating profile role
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin')
     and new.role is distinct from old.role then
    raise exception 'Role updates require server privileges.';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Auto-create profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        phone = case when coalesce(public.profiles.phone, '') = '' then excluded.phone else public.profiles.phone end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Admin check helper (security definer avoids RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Saved customer addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null default '',
  line1 text not null,
  line2 text not null default '',
  city text not null,
  state text not null default '',
  postal_code text not null,
  country_code char(2) not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists addresses_set_updated_at on public.addresses;
create trigger addresses_set_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

-- Products catalog (base currency INR stored in paise)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sku text unique not null,
  name jsonb not null default '{}'::jsonb,
  subtitle jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  ingredients jsonb not null default '{}'::jsonb,
  badge jsonb not null default '{}'::jsonb,
  net_weight_g integer not null check (net_weight_g > 0),
  price_inr_paise bigint not null check (price_inr_paise >= 0),
  compare_at_inr_paise bigint check (compare_at_inr_paise is null or compare_at_inr_paise >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  image_urls text[] not null default '{}',
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade existing table gracefully if created from older starter schema
alter table public.products add column if not exists sku text;
alter table public.products add column if not exists subtitle jsonb not null default '{}'::jsonb;
alter table public.products add column if not exists ingredients jsonb not null default '{}'::jsonb;
alter table public.products add column if not exists badge jsonb not null default '{}'::jsonb;
alter table public.products add column if not exists compare_at_inr_paise bigint;
alter table public.products add column if not exists sort_order integer not null default 0;
update public.products set sku = upper(replace(slug, '-', '_')) where sku is null;
alter table public.products alter column sku set not null;
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'products_sku_key'
  ) then
    alter table public.products add constraint products_sku_key unique (sku);
  end if;
end $$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Exchange rates (units of target currency per 1 INR)
create table if not exists public.exchange_rates (
  currency_code char(3) primary key,
  units_per_inr numeric(18,8) not null check (units_per_inr > 0),
  source text not null,
  effective_at timestamptz not null,
  expires_at timestamptz not null
);

-- International shipping zones
create table if not exists public.shipping_zones (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  countries text[] not null default '{}',
  base_fee_inr_paise bigint not null check (base_fee_inr_paise >= 0),
  per_extra_250g_inr_paise bigint not null default 0 check (per_extra_250g_inr_paise >= 0),
  free_shipping_threshold_inr_paise bigint check (free_shipping_threshold_inr_paise is null or free_shipping_threshold_inr_paise >= 0),
  estimated_days_min integer not null check (estimated_days_min > 0),
  estimated_days_max integer not null check (estimated_days_max >= estimated_days_min),
  duties_note text not null default '',
  cod_available boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists shipping_zones_set_updated_at on public.shipping_zones;
create trigger shipping_zones_set_updated_at
  before update on public.shipping_zones
  for each row execute function public.set_updated_at();

-- Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique,
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  phone text not null default '',
  locale text not null default 'en',
  status text not null default 'pending' check (status in ('pending','paid','processing','shipped','delivered','cancelled','refunded')),
  payment_method text not null default 'razorpay' check (payment_method in ('razorpay','cod')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded','cod_due')),
  currency_code char(3) not null default 'INR',
  fx_rate_per_inr numeric(18,8) not null default 1,
  fx_source text not null default 'base_inr',
  subtotal_inr_paise bigint not null default 0 check (subtotal_inr_paise >= 0),
  shipping_inr_paise bigint not null default 0 check (shipping_inr_paise >= 0),
  tax_inr_paise bigint not null default 0 check (tax_inr_paise >= 0),
  total_inr_paise bigint not null default 0 check (total_inr_paise >= 0),
  subtotal_minor bigint not null check (subtotal_minor >= 0),
  shipping_minor bigint not null default 0 check (shipping_minor >= 0),
  tax_minor bigint not null default 0 check (tax_minor >= 0),
  total_minor bigint not null check (total_minor >= 0),
  payment_provider text,
  provider_order_id text,
  provider_payment_id text,
  provider_signature text,
  shipping_address jsonb not null default '{}'::jsonb,
  shipping_zone_code text not null default 'IN',
  shipping_estimate text not null default '',
  tracking_carrier text not null default '',
  tracking_number text not null default '',
  notes text not null default '',
  stock_restored boolean not null default false,
  paid_at timestamptz,
  shipped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade existing orders table gracefully if created from older starter schema
alter table public.orders add column if not exists order_number text;
alter table public.orders add column if not exists phone text not null default '';
alter table public.orders add column if not exists locale text not null default 'en';
alter table public.orders add column if not exists payment_method text not null default 'razorpay';
alter table public.orders add column if not exists payment_status text not null default 'pending';
alter table public.orders add column if not exists fx_rate_per_inr numeric(18,8) not null default 1;
alter table public.orders add column if not exists fx_source text not null default 'base_inr';
alter table public.orders add column if not exists subtotal_inr_paise bigint not null default 0;
alter table public.orders add column if not exists shipping_inr_paise bigint not null default 0;
alter table public.orders add column if not exists tax_inr_paise bigint not null default 0;
alter table public.orders add column if not exists total_inr_paise bigint not null default 0;
alter table public.orders add column if not exists tax_minor bigint not null default 0;
alter table public.orders add column if not exists provider_signature text;
alter table public.orders add column if not exists shipping_zone_code text not null default 'IN';
alter table public.orders add column if not exists shipping_estimate text not null default '';
alter table public.orders add column if not exists tracking_carrier text not null default '';
alter table public.orders add column if not exists tracking_number text not null default '';
alter table public.orders add column if not exists notes text not null default '';
alter table public.orders add column if not exists stock_restored boolean not null default false;
alter table public.orders add column if not exists paid_at timestamptz;
alter table public.orders add column if not exists shipped_at timestamptz;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- Order line items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_slug text not null default '',
  product_name text not null,
  net_weight_g integer not null default 0,
  quantity integer not null check (quantity > 0),
  unit_price_inr_paise bigint not null default 0 check (unit_price_inr_paise >= 0),
  line_total_inr_paise bigint not null default 0 check (line_total_inr_paise >= 0),
  unit_price_minor bigint not null check (unit_price_minor >= 0),
  line_total_minor bigint not null check (line_total_minor >= 0)
);

alter table public.order_items add column if not exists product_slug text not null default '';
alter table public.order_items add column if not exists net_weight_g integer not null default 0;
alter table public.order_items add column if not exists unit_price_inr_paise bigint not null default 0;
alter table public.order_items add column if not exists line_total_inr_paise bigint not null default 0;

-- Order audit / webhook events
create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  note text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Newsletter double opt-in subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  locale text not null default 'en',
  consent_at timestamptz not null,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  confirmation_token_hash text,
  unsubscribe_token_hash text,
  token_expires_at timestamptz,
  consent_source text not null default 'website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.newsletter_subscribers add column if not exists locale text not null default 'en';
alter table public.newsletter_subscribers add column if not exists unsubscribe_token_hash text;

drop trigger if exists newsletter_subscribers_set_updated_at on public.newsletter_subscribers;
create trigger newsletter_subscribers_set_updated_at
  before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

-- Customer contact inquiries
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  order_number text not null default '',
  message text not null,
  locale text not null default 'en',
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists contact_messages_set_updated_at on public.contact_messages;
create trigger contact_messages_set_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

-- Atomic stock management RPCs (service-role only)
create or replace function public.decrement_product_stock(p_product_id uuid, p_qty integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  if p_qty is null or p_qty <= 0 then
    return false;
  end if;
  update public.products
    set stock_quantity = stock_quantity - p_qty
    where id = p_product_id
      and is_active = true
      and stock_quantity >= p_qty;
  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

create or replace function public.restore_product_stock(p_product_id uuid, p_qty integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_qty is null or p_qty <= 0 then
    return;
  end if;
  update public.products
    set stock_quantity = stock_quantity + p_qty
    where id = p_product_id;
end;
$$;

revoke execute on function public.decrement_product_stock(uuid, integer) from public, anon, authenticated;
revoke execute on function public.restore_product_stock(uuid, integer) from public, anon, authenticated;
grant execute on function public.decrement_product_stock(uuid, integer) to service_role;
grant execute on function public.restore_product_stock(uuid, integer) to service_role;

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.products enable row level security;
alter table public.exchange_rates enable row level security;
alter table public.shipping_zones enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- Profiles policies
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated using (auth.uid() = id or public.is_admin());
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Addresses policies
drop policy if exists "Users manage own addresses" on public.addresses;
create policy "Users manage own addresses" on public.addresses for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Products policies
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select to anon, authenticated using (is_active = true or public.is_admin());
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Exchange rates policies
drop policy if exists "Public can read unexpired exchange rates" on public.exchange_rates;
create policy "Public can read unexpired exchange rates" on public.exchange_rates for select to anon, authenticated using (expires_at > now() or public.is_admin());
drop policy if exists "Admins manage exchange rates" on public.exchange_rates;
create policy "Admins manage exchange rates" on public.exchange_rates for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Shipping zones policies
drop policy if exists "Public can read active shipping zones" on public.shipping_zones;
create policy "Public can read active shipping zones" on public.shipping_zones for select to anon, authenticated using (is_active = true or public.is_admin());
drop policy if exists "Admins manage shipping zones" on public.shipping_zones;
create policy "Admins manage shipping zones" on public.shipping_zones for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders & order items & events policies
drop policy if exists "Customers can read their own orders" on public.orders;
create policy "Customers can read their own orders" on public.orders for select to authenticated using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Customers can read their own order items" on public.order_items;
create policy "Customers can read their own order items" on public.order_items for select to authenticated using (
  public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);

drop policy if exists "Admins read order events" on public.order_events;
create policy "Admins read order events" on public.order_events for select to authenticated using (public.is_admin());

-- Newsletter & contact messages: admins read/manage, server service_role writes
drop policy if exists "Admins manage subscribers" on public.newsletter_subscribers;
create policy "Admins manage subscribers" on public.newsletter_subscribers for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage contact messages" on public.contact_messages;
create policy "Admins manage contact messages" on public.contact_messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Indexes
create index if not exists addresses_user_id_idx on public.addresses(user_id);
create index if not exists products_active_sort_idx on public.products(is_active, sort_order);
create index if not exists orders_user_id_created_at_idx on public.orders(user_id, created_at desc);
create index if not exists orders_provider_order_id_idx on public.orders(provider_order_id);
create index if not exists orders_status_created_at_idx on public.orders(status, created_at desc);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_events_order_id_idx on public.order_events(order_id, created_at desc);
create index if not exists newsletter_subscribers_confirmed_at_idx on public.newsletter_subscribers(confirmed_at);
create index if not exists contact_messages_status_idx on public.contact_messages(status, created_at desc);

-- Supabase Storage bucket for product photography
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- Seed products (250g pouch at ₹1,999 and 100g jar at ₹799)
insert into public.products (
  slug, sku, name, subtitle, description, ingredients, badge,
  net_weight_g, price_inr_paise, stock_quantity, image_urls, is_active, sort_order
)
values
  (
    'zerocaff-pouch-250g',
    'ZC-POUCH-250G',
    '{"en":"ZEROCAFF Caffeine-Free Coffee","hi":"ZEROCAFF कैफीन-फ्री कॉफी","es":"ZEROCAFF Café Sin Cafeína","fr":"ZEROCAFF Café Sans Caféine","de":"ZEROCAFF Koffeinfreier Kaffee"}'::jsonb,
    '{"en":"The signature stand-up zipper pouch","hi":"सिग्नेचर स्टैंड-अप ज़िपर पाउच","es":"La bolsa insignia con cierre","fr":"Le sachet refermable signature","de":"Der Signature-Standbeutel mit Zipper"}'::jsonb,
    '{"en":"A smooth, full-bodied caffeine-free coffee ritual crafted for mornings, afternoon pauses, and calm evenings. Resealable 250 g pouch designed to keep aroma fresh and prepare effortlessly as cappuccino, latte, mocha, iced coffee, caramel macchiato, or espresso martini.","hi":"सुबह, दोपहर और सुकूनभरी शामों के लिए एक स्मूथ और रिच कैफीन-फ्री कॉफी। 250 ग्राम का रीसीलेबल पाउच — कैपुचीनो, लाटे, मोका, आइस्ड कॉफी, कैरामेल मैकियाटो या एस्प्रेसो मार्टिनी के लिए उपयुक्त।","es":"Un ritual suave y con cuerpo sin cafeína para cualquier hora del día. Bolsa resellable de 250 g pensada para cappuccino, latte, mocha, café helado, caramel macchiato o espresso martini.","fr":"Un rituel sans caféine rond et velouté pour chaque moment de la journée. Sachet refermable de 250 g idéal pour cappuccino, latte, mocha, café glacé, caramel macchiato ou espresso martini.","de":"Ein sanftes, vollmundiges koffeinfreies Kaffeeritual für jede Tageszeit. Wiederverschließbarer 250-g-Beutel für Cappuccino, Latte, Mocha, Iced Coffee, Caramel Macchiato oder Espresso Martini."}'::jsonb,
    '{"en":"Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Allergen information: Contains milk.","hi":"चिकोरी रूट एक्सट्रैक्ट, मिल्क प्रोटीन, वैनिलिन, फ्लेवरिंग्स। एलर्जेन जानकारी: इसमें दूध शामिल है।","es":"Extracto de raíz de achicoria, proteína de leche, vainillina, aromas. Alérgenos: Contiene leche.","fr":"Extrait de racine de chicorée, protéines de lait, vanilline, arômes. Allergènes : Contient du lait.","de":"Zichorienwurzelextrakt, Milchprotein, Vanillin, Aromen. Allergene: Enthält Milch."}'::jsonb,
    '{"en":"Signature pouch","hi":"सिग्नेचर पाउच","es":"Bolsa insignia","fr":"Sachet signature","de":"Signature-Beutel"}'::jsonb,
    250,
    199900,
    100,
    array['/images/zerocaff-pouch-front.webp', '/images/zerocaff-pouch-front-back.webp'],
    true,
    1
  ),
  (
    'zerocaff-jar-100g',
    'ZC-JAR-100G',
    '{"en":"ZEROCAFF Coffee Jar","hi":"ZEROCAFF कॉफी जार","es":"ZEROCAFF Tarro de Café","fr":"ZEROCAFF Pot de Café","de":"ZEROCAFF Kaffeeglas"}'::jsonb,
    '{"en":"The compact everyday glass jar","hi":"रोज़मर्रा के लिए कॉम्पैक्ट ग्लास जार","es":"El tarro compacto de cada día","fr":"Le pot compact du quotidien","de":"Das kompakte Alltagsglas"}'::jsonb,
    '{"en":"Your countertop-ready 100 g ZEROCAFF jar — ideal for discovering the caffeine-free ritual, desk mornings, or effortless gifting. Tight-fitting lid preserves rich flavour sip after sip.","hi":"आपकी किचन या डेस्क के लिए तैयार 100 ग्राम का ZEROCAFF जार — पहली बार आज़माने या गिफ्टिंग के लिए बेहतरीन। एयरटाइट ढक्कन हर कप में ताज़गी बनाए रखता है।","es":"Un formato de 100 g listo para tu cocina o escritorio, perfecto para probar el ritual sin cafeína o regalar.","fr":"Un format de 100 g prêt à poser sur le comptoir ou le bureau, idéal pour découvrir le rituel ou offrir.","de":"Das 100-g-Glas für Küche oder Schreibtisch — ideal zum Kennenlernen oder Verschenken."}'::jsonb,
    '{"en":"Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Allergen information: Contains milk.","hi":"चिकोरी रूट एक्सट्रैक्ट, मिल्क प्रोटीन, वैनिलिन, फ्लेवरिंग्स। एलर्जेन जानकारी: इसमें दूध शामिल है।","es":"Extracto de raíz de achicoria, proteína de leche, vainillina, aromas. Alérgenos: Contiene leche.","fr":"Extrait de racine de chicorée, protéines de lait, vanilline, arômes. Allergènes : Contient du lait.","de":"Zichorienwurzelextrakt, Milchprotein, Vanillin, Aromen. Allergene: Enthält Milch."}'::jsonb,
    '{"en":"Everyday jar","hi":"डेली जार","es":"Tarro diario","fr":"Pot quotidien","de":"Alltagsglas"}'::jsonb,
    100,
    79900,
    100,
    array['/images/zerocaff-jar-100g.webp', '/images/zerocaff-pouch-front-back.webp'],
    true,
    2
  )
on conflict (slug) do nothing;

-- Seed shipping zones (values in INR paise; adjust anytime from /admin)
insert into public.shipping_zones (
  code, name, countries, base_fee_inr_paise, per_extra_250g_inr_paise,
  free_shipping_threshold_inr_paise, estimated_days_min, estimated_days_max,
  duties_note, cod_available, is_active, sort_order
)
values
  ('IN', 'India (Domestic)', array['IN'], 9900, 0, 199900, 2, 5, 'MRP is inclusive of GST. Free domestic shipping on orders ₹1,999+.', true, true, 1),
  ('ME', 'UAE & Gulf', array['AE','SA','QA','OM','BH','KW'], 149900, 45000, 999900, 5, 9, 'Zero-rated export from India. Local import duties or VAT may apply on delivery (DAP).', false, true, 2),
  ('APAC', 'Asia-Pacific', array['SG','AU','NZ','JP','MY','TH','HK'], 169900, 50000, 1199900, 6, 11, 'Zero-rated export from India. Local import duties or GST may apply on delivery (DAP).', false, true, 3),
  ('EUUK', 'United Kingdom & Europe', array['GB','DE','FR','ES','IT','NL','BE','AT','SE','DK','FI','IE','PT','CH','NO'], 189900, 55000, 1299900, 7, 12, 'Zero-rated export from India. Local customs duties or VAT may apply on delivery (DAP).', false, true, 4),
  ('NA', 'United States & Canada', array['US','CA'], 219900, 65000, 1499900, 7, 14, 'Zero-rated export from India. Local import duties or sales tax may apply on delivery (DAP).', false, true, 5)
on conflict (code) do nothing;

-- Seed base exchange rate rows (run /api/cron/fx or click Sync Rates in /admin for live market rates)
insert into public.exchange_rates (currency_code, units_per_inr, source, effective_at, expires_at)
values
  ('INR', 1.00000000, 'base_inr', now(), now() + interval '100 years'),
  ('USD', 0.01190000, 'seed_baseline', now(), now() + interval '2 days'),
  ('EUR', 0.01090000, 'seed_baseline', now(), now() + interval '2 days'),
  ('GBP', 0.00930000, 'seed_baseline', now(), now() + interval '2 days'),
  ('AED', 0.04370000, 'seed_baseline', now(), now() + interval '2 days'),
  ('CAD', 0.01630000, 'seed_baseline', now(), now() + interval '2 days'),
  ('AUD', 0.01840000, 'seed_baseline', now(), now() + interval '2 days'),
  ('SGD', 0.01610000, 'seed_baseline', now(), now() + interval '2 days'),
  ('JPY', 1.78000000, 'seed_baseline', now(), now() + interval '2 days')
on conflict (currency_code) do nothing;
