import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer, isSupabaseConfigured } from '@/lib/supabase/server';
import { sanitizeRedirectPath } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const next = sanitizeRedirectPath(request.nextUrl.searchParams.get('next'), '/account');

  if (code && isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServer();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(new URL(next, request.url));
      }
    } catch {
      // Fall through to error redirect
    }
  }

  return NextResponse.redirect(new URL('/account?authError=verification_failed', request.url));
}
