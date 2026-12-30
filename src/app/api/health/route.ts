import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import { isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { isResendConfigured } from '@/lib/email';
import { isRazorpayConfigured } from '@/lib/razorpay';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    services: {
      supabaseClient: isSupabaseConfigured(),
      supabaseAdmin: isSupabaseAdminConfigured(),
      resend: isResendConfigured(),
      razorpay: isRazorpayConfigured(),
      razorpayWebhook: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
      indiaCod: process.env.ENABLE_INDIA_COD !== 'false',
      fxCron: Boolean(process.env.CRON_SECRET),
    },
  });
}
