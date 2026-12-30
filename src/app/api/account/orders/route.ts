import { NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createSupabaseServer } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from('orders')
    .select(
      'id, order_number, status, payment_method, payment_status, currency_code, subtotal_minor, shipping_minor, total_minor, shipping_estimate, tracking_carrier, tracking_number, created_at',
    )
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ orders: data ?? [] });
}
