import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createSupabaseServer } from '@/lib/supabase/server';
import { validateAddress } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', auth.user.id)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ addresses: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = validateAddress(body);
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

    const supabase = await createSupabaseServer();
    if (parsed.data.isDefault) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', auth.user.id);
    }

    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: auth.user.id,
        label: parsed.data.label || 'Home',
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        line1: parsed.data.line1,
        line2: parsed.data.line2 || '',
        city: parsed.data.city,
        state: parsed.data.state || '',
        postal_code: parsed.data.postalCode,
        country_code: parsed.data.countryCode,
        is_default: Boolean(parsed.data.isDefault),
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ address: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid address payload.' }, { status: 400 });
  }
}
