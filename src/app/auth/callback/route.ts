import { NextRequest, NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createSupabaseServer, isSupabaseConfigured } from '@/lib/supabase/server';
import { sanitizeRedirectPath } from '@/lib/validation';

export const runtime = 'nodejs';

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

async function syncPhoneIfEmpty(
  supabase: Awaited<ReturnType<typeof createSupabaseServer>>,
  user: { id: string; user_metadata?: Record<string, unknown> } | null,
) {
  const metaPhone =
    typeof user?.user_metadata?.phone === 'string'
      ? user.user_metadata.phone.trim().slice(0, 32)
      : '';
  if (metaPhone && user?.id) {
    await supabase
      .from('profiles')
      .update({ phone: metaPhone })
      .eq('id', user.id)
      .eq('phone', '');
  }
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const code = sp.get('code');
  const tokenHash = sp.get('token_hash');
  const rawType = sp.get('type') as EmailOtpType | null;
  const defaultNext = rawType === 'recovery' ? '/account/settings?recovery=1' : '/account';
  const next = sanitizeRedirectPath(sp.get('next'), defaultNext);

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServer();

      // 1. PKCE authorization code exchange (default Supabase Auth flow)
      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
          await syncPhoneIfEmpty(supabase, data.user);
          return NextResponse.redirect(new URL(next, request.url));
        }
      }

      // 2. Direct token_hash verification (cross-device links & custom redirects)
      if (tokenHash && rawType && VALID_OTP_TYPES.has(rawType)) {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: rawType,
        });
        if (!error) {
          await syncPhoneIfEmpty(supabase, data.user);
          return NextResponse.redirect(new URL(next, request.url));
        }
      }
    } catch {
      // Fall through to error redirect
    }
  }

  return NextResponse.redirect(new URL('/account?authError=verification_failed', request.url));
}
