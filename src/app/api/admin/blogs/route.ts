import { NextRequest, NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth';
import { sanitizeBlogHtml } from '@/lib/blog/sanitize';
import { mapDbBlogToPost } from '@/lib/blog/server';
import { estimateReadingTimeMinutes, slugifyBlogTitle, type BlogStatus } from '@/lib/blog/types';
import { CACHE_TAGS, invalidateAdminCache, invalidatePublicCaches } from '@/lib/cache';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { cleanText, isValidImageUrl, isValidSlug } from '@/lib/validation';

export const runtime = 'nodejs';

const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' };

function tableMissingMessage(err: { code?: string; message?: string }) {
  if (err.code === '42P01' || err.code === 'PGRST205' || /relation .* does not exist/i.test(err.message || '')) {
    return 'Blog database table is not initialized yet. Run supabase/migrations/20261231_blogs_system.sql in SQL Editor.';
  }
  return err.message || 'Database error.';
}

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from('blogs')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: tableMissingMessage(error), migrationRequired: error.code === '42P01' || error.code === 'PGRST205' },
      { status: error.code === '42P01' || error.code === 'PGRST205' ? 503 : 500, headers: NO_STORE },
    );
  }

  return NextResponse.json(
    { posts: (data ?? []).map((row) => mapDbBlogToPost(row as Record<string, unknown> & { id: string; slug: string; title: string })) },
    { headers: NO_STORE },
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      title?: string;
      subtitle?: string;
      slug?: string;
      excerpt?: string;
      contentHtml?: string;
      featuredImage?: string;
      featuredImageAlt?: string;
      category?: string;
      tags?: string[] | string;
      authorName?: string;
      status?: string;
      scheduledAt?: string | null;
      seoTitle?: string;
      seoDescription?: string;
    };

    const title = cleanText(body.title, 200);
    if (title.length < 3) {
      return NextResponse.json({ error: 'Blog title must be at least 3 characters.' }, { status: 400, headers: NO_STORE });
    }

    const rawSlug = body.slug ? slugifyBlogTitle(body.slug) : slugifyBlogTitle(title);
    if (!isValidSlug(rawSlug)) {
      return NextResponse.json({ error: 'Invalid URL slug.' }, { status: 400, headers: NO_STORE });
    }

    const contentHtml = sanitizeBlogHtml(String(body.contentHtml || ''));
    const excerpt = cleanText(body.excerpt, 400) || contentHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220);
    const rawImg = cleanText(body.featuredImage, 500);
    const featuredImage = rawImg && isValidImageUrl(rawImg) ? rawImg : '/images/zerocaff-pouch-front.webp';
    const status: BlogStatus = ['draft', 'scheduled', 'published'].includes(String(body.status))
      ? (body.status as BlogStatus)
      : 'draft';

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => cleanText(t, 40)).filter(Boolean).slice(0, 12)
      : String(body.tags || '')
          .split(',')
          .map((t) => cleanText(t, 40))
          .filter(Boolean)
          .slice(0, 12);

    const publishedAt = status === 'published' ? new Date().toISOString() : null;
    const scheduledAt = status === 'scheduled' && body.scheduledAt ? new Date(body.scheduledAt).toISOString() : null;
    if (status === 'scheduled' && (!scheduledAt || Number.isNaN(Date.parse(scheduledAt)))) {
      return NextResponse.json({ error: 'Please select a valid future publish date/time for scheduled posts.' }, { status: 400, headers: NO_STORE });
    }

    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('blogs')
      .insert({
        slug: rawSlug,
        title,
        subtitle: cleanText(body.subtitle, 260),
        excerpt,
        content_html: contentHtml,
        featured_image: featuredImage,
        featured_image_alt: cleanText(body.featuredImageAlt, 200) || title,
        category: cleanText(body.category, 60) || 'Coffee Culture',
        tags,
        author_name: cleanText(body.authorName, 100) || auth.profile.full_name || 'ZEROCAFF Editorial',
        author_id: auth.user.id,
        status,
        published_at: publishedAt,
        scheduled_at: scheduledAt,
        reading_time_min: estimateReadingTimeMinutes(contentHtml),
        seo_title: cleanText(body.seoTitle, 160) || title,
        seo_description: cleanText(body.seoDescription, 280) || excerpt,
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: tableMissingMessage(error) }, { status: 400, headers: NO_STORE });
    }

    invalidatePublicCaches([CACHE_TAGS.blogs]);
    invalidateAdminCache();
    return NextResponse.json({ post: mapDbBlogToPost(data) }, { status: 201, headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: 'Invalid blog payload.' }, { status: 400, headers: NO_STORE });
  }
}
