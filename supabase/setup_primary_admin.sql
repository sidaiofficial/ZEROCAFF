-- Promote zerocaff@gmail.com to Primary Super Admin (run AFTER creating zerocaff@gmail.com in Authentication -> Users)
-- Contains ZERO hardcoded passwords or secrets.

-- 1. Ensure super_admin role holds all 16 permissions
insert into public.role_permissions (role_id, permission_id)
select ar.id, p.id
from public.admin_roles ar
cross join public.permissions p
where ar.code = 'super_admin'
on conflict (role_id, permission_id) do nothing;

-- 2. Promote zerocaff@gmail.com in profiles and admin_users
do $$
declare
  v_user_id uuid;
  v_role_id uuid;
begin
  select id into v_user_id
  from auth.users
  where lower(email) = 'zerocaff@gmail.com'
  limit 1;

  if v_user_id is null then
    raise exception 'User zerocaff@gmail.com does not exist in auth.users yet. Create it first in Authentication -> Users -> Add user.';
  end if;

  select id into v_role_id
  from public.admin_roles
  where code = 'super_admin'
  limit 1;

  insert into public.profiles (id, email, full_name, role)
  values (v_user_id, 'zerocaff@gmail.com', 'ZEROCAFF Super Admin', 'admin')
  on conflict (id) do update
    set email = excluded.email,
        full_name = case when coalesce(public.profiles.full_name, '') = '' then excluded.full_name else public.profiles.full_name end,
        role = 'admin',
        updated_at = now();

  insert into public.admin_users (user_id, email, full_name, role_id, is_active)
  values (v_user_id, 'zerocaff@gmail.com', 'ZEROCAFF Super Admin', v_role_id, true)
  on conflict (email) do update
    set user_id = excluded.user_id,
        role_id = excluded.role_id,
        is_active = true,
        updated_at = now();
end $$;
