import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { createSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { getWorldCountry } from '@/lib/admin/countries-195';
import { cleanText, isValidUuid } from '@/lib/validation';

export const runtime = 'nodejs';

type Kind = 'distributor' | 'lead' | 'compliance';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { code } = await context.params;
  const upper = code.trim().toUpperCase();
  if (!getWorldCountry(upper)) return NextResponse.json({ error: 'Country not found.' }, { status: 404 });
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });

  try {
    const body = (await request.json()) as { kind: Kind; payload: Record<string, unknown> };
    const p = body.payload || {};
    const supabase = createSupabaseAdmin();

    if (body.kind === 'distributor') {
      const { data, error } = await supabase
        .from('country_distributors')
        .insert({
          country_code: upper,
          company_name: cleanText(p.companyName, 140),
          contact_name: cleanText(p.contactName, 120),
          email: cleanText(p.email, 254),
          phone: cleanText(p.phone, 40),
          role: ['importer', 'distributor', 'retailer'].includes(String(p.role)) ? String(p.role) : 'distributor',
          status: ['active', 'pending', 'paused'].includes(String(p.status)) ? String(p.status) : 'pending',
          notes: cleanText(p.notes, 500),
        })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true, item: data }, { status: 201 });
    }

    if (body.kind === 'lead') {
      const { data, error } = await supabase
        .from('country_leads')
        .insert({
          country_code: upper,
          company_name: cleanText(p.companyName, 140),
          contact_name: cleanText(p.contactName, 120),
          email: cleanText(p.email, 254),
          phone: cleanText(p.phone, 40),
          lead_type: ['b2b_buyer', 'vendor', 'distributor_app'].includes(String(p.leadType)) ? String(p.leadType) : 'b2b_buyer',
          estimated_monthly_units: Math.max(0, Math.floor(Number(p.estimatedMonthlyUnits ?? 0))),
          status: ['new', 'contacted', 'qualified', 'negotiating', 'converted', 'lost'].includes(String(p.status)) ? String(p.status) : 'new',
          notes: cleanText(p.notes, 500),
        })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true, item: data }, { status: 201 });
    }

    if (body.kind === 'compliance') {
      const { data, error } = await supabase
        .from('country_compliance_docs')
        .insert({
          country_code: upper,
          title: cleanText(p.title, 160),
          doc_type: cleanText(p.docType, 60) || 'import_permit',
          authority: cleanText(p.authority, 120),
          status: ['pending', 'submitted', 'approved', 'expired'].includes(String(p.status)) ? String(p.status) : 'pending',
          expires_on: typeof p.expiresOn === 'string' && p.expiresOn ? p.expiresOn : null,
          notes: cleanText(p.notes, 500),
        })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true, item: data }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown relation kind.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { code } = await context.params;
  const upper = code.trim().toUpperCase();
  const kind = request.nextUrl.searchParams.get('kind') as Kind | null;
  const id = request.nextUrl.searchParams.get('id') || '';
  if (!isValidUuid(id)) return NextResponse.json({ error: 'Invalid id.' }, { status: 400 });
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });

  const table =
    kind === 'distributor'
      ? 'country_distributors'
      : kind === 'lead'
        ? 'country_leads'
        : kind === 'compliance'
          ? 'country_compliance_docs'
          : null;
  if (!table) return NextResponse.json({ error: 'Invalid kind.' }, { status: 400 });

  const supabase = createSupabaseAdmin();
  const { error } = await supabase.from(table).delete().eq('id', id).eq('country_code', upper);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
