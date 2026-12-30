import { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { createSupabaseServer, isSupabaseConfigured } from '@/lib/supabase/server';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

import type { LocaleCode } from '@/lib/i18n';

export type UserProfile = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: 'customer' | 'admin';
  preferred_locale: LocaleCode;
  preferred_currency: string;
};

function getAdminEmailAllowlist(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
  );
}

export async function getSessionUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
}

export async function getUserProfile(user: User | null): Promise<UserProfile | null> {
  if (!user || !isSupabaseConfigured()) return null;
  try {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdmin()
      : await createSupabaseServer();
    const { data, error } = await client
      .from('profiles')
      .select('id, email, full_name, phone, role, preferred_locale, preferred_currency')
      .eq('id', user.id)
      .maybeSingle();

    if (error || !data) {
      const email = (user.email || '').toLowerCase();
      return {
        id: user.id,
        email: user.email || '',
        full_name: (user.user_metadata?.full_name as string) || '',
        phone: '',
        role: getAdminEmailAllowlist().has(email) ? 'admin' : 'customer',
        preferred_locale: 'en',
        preferred_currency: 'INR',
      };
    }

    const row = data as UserProfile;
    const isAllowlisted = getAdminEmailAllowlist().has((user.email || '').toLowerCase());
    return {
      ...row,
      role: row.role === 'admin' || isAllowlisted ? 'admin' : 'customer',
    };
  } catch {
    return null;
  }
}

export async function requireApiUser(): Promise<
  | { ok: true; user: User; profile: UserProfile }
  | { ok: false; response: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentication service is not configured yet.' },
        { status: 503 },
      ),
    };
  }

  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 }),
    };
  }

  const profile = await getUserProfile(user);
  if (!profile) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Could not load account profile.' }, { status: 403 }),
    };
  }

  return { ok: true, user, profile };
}

export async function requireApiAdmin(): Promise<
  | { ok: true; user: User; profile: UserProfile }
  | { ok: false; response: NextResponse }
> {
  const result = await requireApiUser();
  if (!result.ok) return result;

  if (result.profile.role !== 'admin') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Admin access required.' }, { status: 403 }),
    };
  }

  return result;
}
