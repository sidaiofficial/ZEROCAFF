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
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .select('email, token_expires_at')
      .eq('confirmation_token_hash', tokenHash)
      .is('confirmed_at', null)
      .maybeSingle();

    if (error || !data || new Date(data.token_expires_at).getTime() < Date.now()) {
      return NextResponse.redirect(new URL('/?newsletter=expired', request.url));
    }

    const { error: updateError } = await supabase
      .from('newsletter_subscribers')
      .update({ confirmed_at: new Date().toISOString(), confirmation_token_hash: null, token_expires_at: null })
      .eq('confirmation_token_hash', tokenHash);

    if (updateError) throw updateError;
    return NextResponse.redirect(new URL('/?newsletter=confirmed', request.url));
  } catch (error) {
    console.error('Newsletter confirmation failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.redirect(new URL('/?newsletter=error', request.url));
  }
}
