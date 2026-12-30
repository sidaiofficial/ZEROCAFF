import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { requireApiUser } from '@/lib/auth';
import { sendContactEmails } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { cleanText, COUNTRY_CODE_REGEX, isValidEmail } from '@/lib/validation';
import { safeLocale } from '@/lib/i18n';

export const runtime = 'nodejs';

const VALID_TYPES = new Set([
  'wholesale',
  'distributor',
  'partner',
  'private_label',
  'export',
  'quote',
  'regional_partner',
  'subscription',
]);

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ enquiries: [] });
  }

  try {
    const supabase = createSupabaseAdmin();
    const userEmail = auth.user.email?.toLowerCase() || '';
    const [leadsRes, msgsRes] = await Promise.all([
      supabase
        .from('country_leads')
        .select('id, country_code, company_name, lead_type, estimated_monthly_units, status, notes, created_at')
        .eq('email', userEmail)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('contact_messages')
        .select('id, subject, message, status, created_at')
        .eq('email', userEmail)
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    return NextResponse.json({
      leads: leadsRes.data ?? [],
      messages: msgsRes.data ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not load enquiries.' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(`b2b:${getClientIp(request)}`, 6, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many enquiries submitted recently. Please wait a few minutes.' },
      { status: 429 },
    );
  }

  try {
    const body = (await request.json()) as {
      enquiryType?: string;
      companyName?: string;
      contactName?: string;
      email?: string;
      phone?: string;
      countryCode?: string;
      estimatedMonthlyUnits?: number;
      productInterest?: string;
      message?: string;
      locale?: string;
    };

    const enquiryType = VALID_TYPES.has(String(body.enquiryType || ''))
      ? String(body.enquiryType)
      : 'quote';
    const companyName = cleanText(body.companyName, 160);
    const contactName = cleanText(body.contactName, 120);
    const email = cleanText(body.email, 254).toLowerCase();
    const phone = cleanText(body.phone, 40);
    const rawCc = cleanText(body.countryCode, 2).toUpperCase();
    const countryCode = COUNTRY_CODE_REGEX.test(rawCc) ? rawCc : 'IN';
    const units = Math.max(0, Math.min(1_000_000, Math.floor(Number(body.estimatedMonthlyUnits || 0))));
    const productInterest = cleanText(body.productInterest, 200);
    const message = cleanText(body.message, 3000);

    if (contactName.length < 2) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
    if (!isValidEmail(email)) return NextResponse.json({ error: 'Please enter a valid business email address.' }, { status: 400 });
    if (enquiryType !== 'subscription' && companyName.length < 2) {
      return NextResponse.json({ error: 'Please enter your company or business name.' }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json({ error: 'Please share a brief enquiry message (at least 10 characters).' }, { status: 400 });
    }

    const leadType =
      enquiryType === 'distributor' || enquiryType === 'regional_partner'
        ? 'distributor_app'
        : enquiryType === 'private_label'
          ? 'vendor'
          : 'b2b_buyer';

    const subjectLabel = `[${enquiryType.replace('_', ' ').toUpperCase()}] ${companyName || contactName} (${countryCode})`;
    const combinedMessage = [
      productInterest ? `Products: ${productInterest}` : '',
      units > 0 ? `Est. Monthly Units: ${units}` : '',
      phone ? `Phone: ${phone}` : '',
      `Country: ${countryCode}`,
      '',
      message,
    ]
      .filter(Boolean)
      .join('\n');

    if (isSupabaseAdminConfigured()) {
      const supabase = createSupabaseAdmin();
      await Promise.allSettled([
        supabase.from('contact_messages').insert({
          name: contactName,
          email,
          subject: subjectLabel.slice(0, 160),
          order_number: '',
          message: combinedMessage.slice(0, 3000),
          locale: safeLocale(body.locale),
        }),
        supabase.from('country_leads').insert({
          country_code: countryCode,
          company_name: companyName || contactName,
          contact_name: contactName,
          email,
          phone,
          lead_type: leadType,
          estimated_monthly_units: units,
          status: 'new',
          notes: combinedMessage.slice(0, 1000),
        }),
      ]);
    }

    await sendContactEmails({
      name: `${contactName}${companyName ? ` (${companyName})` : ''}`,
      email,
      subject: subjectLabel,
      orderNumber: '',
      message: combinedMessage,
    }).catch(() => {});

    return NextResponse.json({
      ok: true,
      message: 'Enquiry received. Our team will respond within 1–2 business days.',
    });
  } catch {
    return NextResponse.json({ error: 'Could not submit your enquiry. Please try again.' }, { status: 500 });
  }
}
