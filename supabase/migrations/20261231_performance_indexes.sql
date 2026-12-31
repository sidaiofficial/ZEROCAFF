-- ============================================================================
-- ZEROCAFF — Production PostgreSQL Performance & Indexing Migration
-- Optimizes storefront catalog lookups, admin dashboard aggregates,
-- pagination queries, and RLS policy foreign-key lookups.
-- Safe & idempotent (if not exists + to_regclass checks).
-- ============================================================================

do $$
begin
  -- Products & Catalog
  if to_regclass('public.products') is not null then
    create index if not exists idx_products_active_sort
      on public.products (is_active, sort_order);
    create index if not exists idx_products_low_stock
      on public.products (stock_quantity)
      where is_active = true;
  end if;

  -- Orders & Items
  if to_regclass('public.orders') is not null then
    create index if not exists idx_orders_status_created
      on public.orders (status, created_at desc);
    create index if not exists idx_orders_payment_created
      on public.orders (payment_status, created_at desc);
    create index if not exists idx_orders_email_created
      on public.orders (email, created_at desc);
    create index if not exists idx_orders_user_created
      on public.orders (user_id, created_at desc);
  end if;

  if to_regclass('public.order_items') is not null then
    create index if not exists idx_order_items_order_id
      on public.order_items (order_id);
  end if;

  -- Inventory & Warehouses
  if to_regclass('public.inventory_batches') is not null then
    create index if not exists idx_inv_batches_prod_status
      on public.inventory_batches (product_id, status, expires_on);
  end if;

  -- Payments & Refunds
  if to_regclass('public.payments') is not null then
    create index if not exists idx_payments_order_status_created
      on public.payments (order_id, status, created_at desc);
  end if;

  -- Customers & Profiles (RLS-friendly PK/FK lookups)
  if to_regclass('public.customers') is not null then
    create index if not exists idx_customers_created_desc
      on public.customers (created_at desc);
  end if;

  -- Reviews, Support & Contact
  if to_regclass('public.reviews') is not null then
    create index if not exists idx_reviews_product_status_created
      on public.reviews (product_id, status, created_at desc);
  end if;

  if to_regclass('public.support_tickets') is not null then
    create index if not exists idx_support_tickets_status_created
      on public.support_tickets (status, created_at desc);
  end if;

  if to_regclass('public.contact_messages') is not null then
    create index if not exists idx_contact_messages_status_created
      on public.contact_messages (status, created_at desc);
    create index if not exists idx_contact_messages_email_created
      on public.contact_messages (email, created_at desc);
  end if;

  -- Exchange Rates & Shipping
  if to_regclass('public.exchange_rates') is not null then
    create index if not exists idx_fx_currency_expires
      on public.exchange_rates (currency_code, expires_at);
  end if;

  if to_regclass('public.shipping_zones') is not null then
    create index if not exists idx_shipping_zones_active_sort
      on public.shipping_zones (is_active, sort_order);
  end if;

  -- Countries (195-country directory)
  if to_regclass('public.countries') is not null then
    create index if not exists idx_countries_region_name
      on public.countries (region, name);
  end if;

  -- Newsletter
  if to_regclass('public.newsletter_subscribers') is not null then
    create index if not exists idx_newsletter_active_confirmed
      on public.newsletter_subscribers (confirmed_at)
      where confirmed_at is not null and unsubscribed_at is null;
  end if;
end $$;
