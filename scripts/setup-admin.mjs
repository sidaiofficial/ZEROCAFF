import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

// Usage (never pass secrets in shell history if avoidable):
//   node scripts/setup-admin.mjs
// Reads NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY from .env.local
// and prompts securely for the admin password (or reads ADMIN_INIT_PASSWORD env var).

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'zerocaff@gmail.com').trim().toLowerCase();
const ADMIN_NAME = process.env.ADMIN_NAME || 'ZEROCAFF Super Admin';

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return {};
  return Object.fromEntries(
    fs.readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .filter((l) => l && !l.startsWith('#') && l.includes('='))
      .map((l) => {
        const i = l.indexOf('=');
        return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^['"]|['"]$/g, '')];
      }),
  );
}

function promptPassword(label) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.stdoutMuted = true;
    rl._writeToOutput = (str) => {
      if (rl.stdoutMuted && str !== '\n' && str !== '\r\n' && str !== '\r') return;
      process.stdout.write(str);
    };
    rl.question(label, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

async function main() {
  const env = { ...loadEnvLocal(), ...process.env };
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
    process.exit(1);
  }

  const password = env.ADMIN_INIT_PASSWORD || (await promptPassword(`Enter password for ${ADMIN_EMAIL}: `));
  if (password.length < 8) {
    console.error('Password must be at least 8 characters.');
    process.exit(1);
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  // 1. Find existing auth user or create one
  const listRes = await fetch(`${url}/auth/v1/admin/users?per_page=1000`, { headers });
  if (!listRes.ok) throw new Error(`Failed to list users: HTTP ${listRes.status}`);
  const { users = [] } = await listRes.json();
  let user = users.find((u) => (u.email || '').toLowerCase() === ADMIN_EMAIL);

  if (user) {
    const updRes = await fetch(`${url}/auth/v1/admin/users/${user.id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        password,
        email_confirm: true,
        user_metadata: { full_name: ADMIN_NAME, role: 'admin' },
      }),
    });
    if (!updRes.ok) throw new Error(`Failed to update auth user: HTTP ${updRes.status}`);
    user = await updRes.json();
    console.log(`Updated auth user: ${ADMIN_EMAIL}`);
  } else {
    const createRes = await fetch(`${url}/auth/v1/admin/users`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password,
        email_confirm: true,
        user_metadata: { full_name: ADMIN_NAME, role: 'admin' },
      }),
    });
    if (!createRes.ok) throw new Error(`Failed to create auth user: HTTP ${createRes.status}`);
    user = await createRes.json();
    console.log(`Created auth user: ${ADMIN_EMAIL}`);
  }

  // 2. Ensure super_admin has all 16 permissions
  const [roles, perms] = await Promise.all([
    fetch(`${url}/rest/v1/admin_roles?code=eq.super_admin&select=id`, { headers }).then((r) => r.json()),
    fetch(`${url}/rest/v1/permissions?select=id`, { headers }).then((r) => r.json()),
  ]);
  const roleId = roles[0]?.id;
  if (roleId && perms.length > 0) {
    await fetch(`${url}/rest/v1/role_permissions?on_conflict=role_id,permission_id`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=ignore-duplicates' },
      body: JSON.stringify(perms.map((p) => ({ role_id: roleId, permission_id: p.id }))),
    });
  }

  // 3. Upsert profiles.role = 'admin'
  const profRes = await fetch(`${url}/rest/v1/profiles?on_conflict=id`, {
    method: 'POST',
    headers: { ...headers, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({
      id: user.id,
      email: ADMIN_EMAIL,
      full_name: ADMIN_NAME,
      role: 'admin',
    }),
  });
  if (!profRes.ok) throw new Error(`Failed to upsert profile: HTTP ${profRes.status}`);

  // 4. Upsert user_roles (if migration has been executed)
  const urRes = await fetch(`${url}/rest/v1/user_roles?on_conflict=user_id`, {
    method: 'POST',
    headers: { ...headers, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({
      user_id: user.id,
      email: ADMIN_EMAIL,
      role: 'admin',
    }),
  });
  if (urRes.ok) {
    console.log(`Synced user_roles: ${ADMIN_EMAIL} -> admin`);
  } else if (urRes.status !== 404) {
    console.warn(`user_roles sync returned HTTP ${urRes.status} (run supabase/migrations/20261231_admin_rbac_user_roles.sql first).`);
  }

  // 5. Upsert admin_users with super_admin role
  const adminRes = await fetch(`${url}/rest/v1/admin_users?on_conflict=email`, {
    method: 'POST',
    headers: { ...headers, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({
      user_id: user.id,
      email: ADMIN_EMAIL,
      full_name: ADMIN_NAME,
      role_id: roleId,
      is_active: true,
    }),
  });
  if (!adminRes.ok) throw new Error(`Failed to upsert admin_users: HTTP ${adminRes.status}`);

  console.log(`Configured ${ADMIN_EMAIL} as Super Admin (${perms.length} permissions linked).`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
