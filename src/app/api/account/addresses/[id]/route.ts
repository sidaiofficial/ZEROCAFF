import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createSupabaseServer } from '@/lib/supabase/server';
import { isValidUuid, validateAddress } from '@/lib/validation';

export const runtime = 'nodejs';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid address id.' }, { status: 400 });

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
      .update({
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
      .eq('id', id)
      .eq('user_id', auth.user.id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ address: data });
  } catch {
    return NextResponse.json({ error: 'Invalid address payload.' }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid address id.' }, { status: 400 });

  const supabase = await createSupabaseServer();
  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', id)
    .eq('user_id', auth.user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
