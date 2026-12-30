import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createSupabaseServer } from '@/lib/supabase/server';
import { cleanText } from '@/lib/validation';
import { isValidCurrency } from '@/lib/currency';
import { safeLocale } from '@/lib/i18n';

export const runtime = 'nodejs';

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ profile: auth.profile });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      full_name?: string;
      phone?: string;
      preferred_locale?: string;
      preferred_currency?: string;
    };

    const updates: Record<string, string> = {};
    if (body.full_name !== undefined) updates.full_name = cleanText(body.full_name, 120);
    if (body.phone !== undefined) updates.phone = cleanText(body.phone, 32);
    if (body.preferred_locale !== undefined) updates.preferred_locale = safeLocale(body.preferred_locale);
    if (body.preferred_currency !== undefined && isValidCurrency(body.preferred_currency)) {
      updates.preferred_currency = body.preferred_currency;
    }

    const supabase = await createSupabaseServer();
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', auth.user.id)
      .select('id, email, full_name, phone, role, preferred_locale, preferred_currency')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ profile: data });
  } catch {
    return NextResponse.json({ error: 'Invalid profile payload.' }, { status: 400 });
  }
}
