import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token');
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
    return NextResponse.redirect(new URL('/?newsletter=invalid', request.url));
  }

  try {
    const supabase = createSupabaseAdmin();
    const tokenHash = createHash('sha256').update(token).digest('hex');
    await supabase
      .from('newsletter_subscribers')
      .update({ unsubscribed_at: new Date().toISOString() })
      .eq('unsubscribe_token_hash', tokenHash);

    return NextResponse.redirect(new URL('/?newsletter=unsubscribed', request.url));
  } catch {
    return NextResponse.redirect(new URL('/?newsletter=error', request.url));
  }
}
