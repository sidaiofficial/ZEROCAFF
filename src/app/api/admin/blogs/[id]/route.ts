import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { sanitizeBlogHtml } from '@/lib/blog/sanitize';
import { mapDbBlogToPost } from '@/lib/blog/server';
import { estimateReadingTimeMinutes, slugifyBlogTitle, type BlogStatus } from '@/lib/blog/types';
import { CACHE_TAGS, invalidateAdminCache, invalidatePublicCaches } from '@/lib/cache';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { cleanText, isValidImageUrl, isValidSlug, isValidUuid } from '@/lib/validation';

export const runtime = 'nodejs';

const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' };

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid blog id.' }, { status: 400, headers: NO_STORE });
  }

  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase.from('blogs').select('*').eq('id', id).maybeSingle();
  if (error || !data) {
    return NextResponse.json({ error: error?.message || 'Blog not found.' }, { status: 404, headers: NO_STORE });
  }
  return NextResponse.json({ post: mapDbBlogToPost(data) }, { headers: NO_STORE });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid blog id.' }, { status: 400, headers: NO_STORE });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    if (typeof body.title === 'string') {
      const t = cleanText(body.title, 200);
      if (t.length < 3) return NextResponse.json({ error: 'Title must be at least 3 characters.' }, { status: 400, headers: NO_STORE });
      updates.title = t;
    }
    if (typeof body.slug === 'string') {
      const s = slugifyBlogTitle(body.slug);
      if (!isValidSlug(s)) return NextResponse.json({ error: 'Invalid URL slug.' }, { status: 400, headers: NO_STORE });
      updates.slug = s;
    }
    if (typeof body.subtitle === 'string') updates.subtitle = cleanText(body.subtitle, 260);
    if (typeof body.excerpt === 'string') updates.excerpt = cleanText(body.excerpt, 400);
    if (typeof body.contentHtml === 'string') {
      const safe = sanitizeBlogHtml(body.contentHtml);
      updates.content_html = safe;
      updates.reading_time_min = estimateReadingTimeMinutes(safe);
    }
    if (typeof body.featuredImage === 'string' && isValidImageUrl(cleanText(body.featuredImage, 500))) {
      updates.featured_image = cleanText(body.featuredImage, 500);
    }
    if (typeof body.featuredImageAlt === 'string') updates.featured_image_alt = cleanText(body.featuredImageAlt, 200);
    if (typeof body.category === 'string') updates.category = cleanText(body.category, 60) || 'Coffee Culture';
    if (body.tags !== undefined) {
      updates.tags = Array.isArray(body.tags)
        ? body.tags.map((t) => cleanText(t, 40)).filter(Boolean).slice(0, 12)
        : String(body.tags || '')
            .split(',')
            .map((t) => cleanText(t, 40))
            .filter(Boolean)
            .slice(0, 12);
    }
    if (typeof body.authorName === 'string') updates.author_name = cleanText(body.authorName, 100) || 'ZEROCAFF Editorial';
    if (typeof body.seoTitle === 'string') updates.seo_title = cleanText(body.seoTitle, 160);
    if (typeof body.seoDescription === 'string') updates.seo_description = cleanText(body.seoDescription, 280);

    if (typeof body.status === 'string' && ['draft', 'scheduled', 'published'].includes(body.status)) {
      const nextStatus = body.status as BlogStatus;
      updates.status = nextStatus;
      if (nextStatus === 'published') {
        updates.published_at = typeof body.publishedAt === 'string' && body.publishedAt ? body.publishedAt : new Date().toISOString();
        updates.scheduled_at = null;
      } else if (nextStatus === 'draft') {
        updates.scheduled_at = null;
      } else if (nextStatus === 'scheduled') {
        const dt = typeof body.scheduledAt === 'string' ? new Date(body.scheduledAt) : null;
        if (!dt || Number.isNaN(dt.getTime())) {
          return NextResponse.json({ error: 'Please provide a valid scheduled publish date/time.' }, { status: 400, headers: NO_STORE });
        }
        updates.scheduled_at = dt.toISOString();
      }
    }

    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('blogs')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: NO_STORE });
    }

    invalidatePublicCaches([CACHE_TAGS.blogs]);
    invalidateAdminCache();
    return NextResponse.json({ post: mapDbBlogToPost(data) }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: 'Invalid blog update payload.' }, { status: 400, headers: NO_STORE });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid blog id.' }, { status: 400, headers: NO_STORE });
  }

  const supabase = createSupabaseAdmin();
  const { error } = await supabase.from('blogs').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400, headers: NO_STORE });
  }

  invalidatePublicCaches([CACHE_TAGS.blogs]);
  invalidateAdminCache();
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
