import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createSupabaseServer } from '@/lib/supabase/server';
import { isValidUuid } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid order id.' }, { status: 400 });

  const supabase = await createSupabaseServer();
  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (error || !order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

  const { data: items } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', id);

  return NextResponse.json({ order, items: items ?? [] });
}
