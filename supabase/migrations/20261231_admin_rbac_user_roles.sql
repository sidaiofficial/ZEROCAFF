-- ============================================================================
-- ZEROCAFF — Production Admin RBAC & user_roles Migration
-- Target Account : zerocaff@gmail.com (role: admin / super_admin)
-- Security Note  : NEVER store passwords or API secrets in SQL.
--                  Create/update the auth.users password securely through
--                  Supabase Dashboard or `node scripts/setup-admin.mjs`.
-- Idempotency    : Safe to run multiple times without errors or data loss.
-- ============================================================================

-- 1. Create public.user_roles linked to auth.users
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'customer' check (role in ('customer', 'admin', 'super_admin')),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_roles_user_id on public.user_roles (user_id);
create index if not exists idx_user_roles_role on public.user_roles (role);

drop trigger if exists user_roles_set_updated_at on public.user_roles;
create trigger user_roles_set_updated_at
  before update on public.user_roles
  for each row execute function public.set_updated_at();

-- Prevent non-server callers from self-escalating roles in user_roles
create or replace function public.protect_user_roles()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin')
     and not public.is_admin() then
    raise exception 'Role assignments require administrator privileges.';
  end if;
  return new;
end;
$$;

drop trigger if exists user_roles_protect on public.user_roles;
create trigger user_roles_protect
  before insert or update on public.user_roles
  for each row execute function public.protect_user_roles();

-- 2. Secure Admin & Role Verification Functions (security definer avoids RLS recursion)
create or replace function public.has_role(p_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.role = p_role
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
    or exists (
      select 1
      from public.user_roles ur
      where ur.user_id = auth.uid()
        and ur.role in ('admin', 'super_admin')
    )
    or exists (
      select 1
      from public.admin_users au
      where au.user_id = auth.uid()
        and au.is_active = true
    );
$$;

revoke all on function public.has_role(text) from public;
grant execute on function public.has_role(text) to authenticated, service_role;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon, service_role;

-- 3. Preserve customer signup flow & auto-assign 'customer' role cleanly
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    'customer'
  )
  on conflict (id) do update
    set email = excluded.email,
        phone = case when coalesce(public.profiles.phone, '') = '' then excluded.phone else public.profiles.phone end;

  insert into public.user_roles (user_id, email, role)
  values (new.id, coalesce(new.email, ''), 'customer')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Backfill existing users into public.user_roles (defaults to 'customer')
insert into public.user_roles (user_id, email, role)
select
  p.id,
  p.email,
  case when p.role = 'admin' then 'admin' else 'customer' end
from public.profiles p
on conflict (user_id) do update
  set email = excluded.email,
      role = case when public.user_roles.role in ('admin', 'super_admin') then public.user_roles.role else excluded.role end;

-- 5. Enable RLS & Admin Policies on public.user_roles
alter table public.user_roles enable row level security;

drop policy if exists "user_roles_select_own_or_admin" on public.user_roles;
create policy "user_roles_select_own_or_admin"
  on public.user_roles
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "user_roles_admin_manage" on public.user_roles;
create policy "user_roles_admin_manage"
  on public.user_roles
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Grant full admin CRUD RLS across Products, Orders, Customers, Inventory, Payments & Settings
-- Uses to_regclass checks so the migration stays clean and idempotent.
do $$
declare
  v_table text;
  v_admin_tables text[] := array[
    'products',
    'product_variants',
    'product_images',
    'categories',
    'orders',
    'order_items',
    'order_events',
    'shipments',
    'customers',
    'customer_addresses',
    'inventory',
    'inventory_batches',
    'warehouses',
    'payments',
    'refunds',
    'store_settings',
    'shipping_zones',
    'coupons',
    'discounts',
    'markets',
    'countries',
    'currencies',
    'languages',
    'exchange_rates',
    'reviews',
    'support_tickets',
    'contact_messages',
    'newsletter_subscribers',
    'audit_logs',
    'admin_users',
    'admin_roles',
    'permissions',
    'role_permissions'
  ];
begin
  foreach v_table in array v_admin_tables loop
    if to_regclass('public.' || v_table) is not null then
      execute format('alter table public.%I enable row level security;', v_table);
      execute format('drop policy if exists %I on public.%I;', v_table || '_rbac_admin_all', v_table);
      execute format(
        'create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin());',
        v_table || '_rbac_admin_all',
        v_table
      );
    end if;
  end loop;
end $$;

-- Ensure profiles & addresses allow admins full read/management while preserving customer own-row access
drop policy if exists "profiles_rbac_admin_select" on public.profiles;
create policy "profiles_rbac_admin_select"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_rbac_admin_update" on public.profiles;
create policy "profiles_rbac_admin_update"
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- 7. Link all 16 permissions to super_admin role
insert into public.role_permissions (role_id, permission_id)
select ar.id, p.id
from public.admin_roles ar
cross join public.permissions p
where ar.code = 'super_admin'
on conflict (role_id, permission_id) do nothing;

-- 8. Assign full admin role to zerocaff@gmail.com (must already exist in auth.users)
do $$
declare
  v_user_id uuid;
  v_super_role_id uuid;
begin
  select id into v_user_id
  from auth.users
  where lower(email) = 'zerocaff@gmail.com'
  limit 1;

  if v_user_id is null then
    raise notice 'auth.users record for zerocaff@gmail.com not found yet. Run `node scripts/setup-admin.mjs` or create the user in Authentication -> Users first, then re-run section 8.';
    return;
  end if;

  select id into v_super_role_id
  from public.admin_roles
  where code = 'super_admin'
  limit 1;

  -- profiles
  insert into public.profiles (id, email, full_name, role)
  values (v_user_id, 'zerocaff@gmail.com', 'ZEROCAFF Super Admin', 'admin')
  on conflict (id) do update
    set email = excluded.email,
        full_name = case when coalesce(public.profiles.full_name, '') = '' then excluded.full_name else public.profiles.full_name end,
        role = 'admin',
        updated_at = now();

  -- user_roles
  insert into public.user_roles (user_id, email, role)
  values (v_user_id, 'zerocaff@gmail.com', 'admin')
  on conflict (user_id) do update
    set email = excluded.email,
        role = 'admin',
        updated_at = now();

  -- admin_users (full super_admin permissions)
  if v_super_role_id is not null then
    insert into public.admin_users (user_id, email, full_name, role_id, is_active)
    values (v_user_id, 'zerocaff@gmail.com', 'ZEROCAFF Super Admin', v_super_role_id, true)
    on conflict (email) do update
      set user_id = excluded.user_id,
          role_id = excluded.role_id,
          is_active = true,
          updated_at = now();
  end if;
end $$;
