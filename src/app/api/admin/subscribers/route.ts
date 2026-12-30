import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { csvCell } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const format = request.nextUrl.searchParams.get('format');
  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .select('id, email, locale, consent_at, confirmed_at, unsubscribed_at, consent_source')
    .order('created_at', { ascending: false })
    .limit(2000);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const rows = data ?? [];

  if (format === 'csv') {
    const header = ['email', 'locale', 'status', 'consent_at', 'confirmed_at', 'unsubscribed_at', 'source']
      .map(csvCell)
      .join(',');
    const lines = rows.map((row) => {
      const status = row.unsubscribed_at
        ? 'unsubscribed'
        : row.confirmed_at
          ? 'confirmed'
          : 'pending';
      return [
        row.email,
        row.locale,
        status,
        row.consent_at,
        row.confirmed_at ?? '',
        row.unsubscribed_at ?? '',
        row.consent_source,
      ]
        .map(csvCell)
        .join(',');
    });
    return new NextResponse([header, ...lines].join('\r\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="zerocaff-subscribers.csv"',
      },
    });
  }

  return NextResponse.json({ subscribers: rows });
}
