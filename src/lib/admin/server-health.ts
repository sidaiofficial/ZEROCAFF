import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { isResendConfigured } from '@/lib/email';
import { isRazorpayConfigured } from '@/lib/razorpay';
import type { SystemHealthStatus } from '@/lib/admin/types';

export async function getSystemHealth(): Promise<SystemHealthStatus> {
  let supabaseConnected = false;
  let schemaReady = false;
  let supabaseDetail = 'Add Supabase URL & keys in .env.local';

  if (isSupabaseAdminConfigured()) {
    try {
      const admin = createSupabaseAdmin();
      const { error } = await admin.from('products').select('id').limit(1);
      supabaseConnected = true;
      if (!error) {
        schemaReady = true;
        supabaseDetail = 'Connected · schema ready';
      } else if (error.code === 'PGRST205') {
        schemaReady = false;
        supabaseDetail = 'Connected · run SQL schema';
      } else {
        supabaseDetail = `Connected · ${error.message.slice(0, 48)}`;
      }
    } catch {
      supabaseDetail = 'Connection unreachable';
    }
  }

  const resendReady = isResendConfigured();
  const razorpayReady = isRazorpayConfigured();
  const webhookReady = Boolean(process.env.RAZORPAY_WEBHOOK_SECRET);
  const onVercel = Boolean(process.env.VERCEL);

  return {
    supabase: {
      connected: supabaseConnected,
      schemaReady,
      detail: supabaseDetail,
    },
    resend: {
      connected: resendReady,
      detail: resendReady ? 'API key & sender configured' : 'Missing RESEND_API_KEY',
    },
    payments: {
      connected: razorpayReady,
      detail: razorpayReady
        ? webhookReady
          ? 'Razorpay + webhook ready'
          : 'Razorpay ready · webhook missing'
        : 'Missing Razorpay keys',
    },
    hosting: {
      connected: onVercel,
      detail: onVercel
        ? `Vercel (${process.env.VERCEL_ENV || 'production'})`
        : 'Local Dev (not deployed to Vercel)',
    },
    shipping: {
      connected: Boolean(process.env.SHIPROCKET_API_TOKEN || process.env.DHL_API_KEY),
      detail:
        process.env.SHIPROCKET_API_TOKEN || process.env.DHL_API_KEY
          ? 'Carrier API connected'
          : 'Zone rates active · carrier API pending',
    },
  };
}
