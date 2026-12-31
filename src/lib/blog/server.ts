import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { CACHE_TAGS } from '@/lib/cache';
import { INITIAL_BLOG_POSTS } from '@/lib/blog/seed-posts';
import { estimateReadingTimeMinutes, type BlogPost, type BlogStatus } from '@/lib/blog/types';

function createPublicReadClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

type DbBlogRow = {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  excerpt?: string | null;
  content_html?: string | null;
  featured_image?: string | null;
  featured_image_alt?: string | null;
  category?: string | null;
  tags?: string[] | null;
  author_name?: string | null;
  status?: string | null;
  published_at?: string | null;
  scheduled_at?: string | null;
  reading_time_min?: number | null;
  seo_title?: string | null;
  seo_description?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export function mapDbBlogToPost(row: DbBlogRow): BlogPost {
  const contentHtml = String(row.content_html || '');
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle || ''),
    excerpt: String(row.excerpt || ''),
    contentHtml,
    featuredImage: String(row.featured_image || '/images/zerocaff-pouch-front.webp'),
    featuredImageAlt: String(row.featured_image_alt || row.title || 'ZEROCAFF blog image'),
    category: String(row.category || 'Coffee Culture'),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    authorName: String(row.author_name || 'ZEROCAFF Editorial'),
    status: (row.status as BlogStatus) || 'draft',
    publishedAt: row.published_at || null,
    scheduledAt: row.scheduled_at || null,
    readingTimeMin: Number(row.reading_time_min || 0) || estimateReadingTimeMinutes(contentHtml),
    seoTitle: String(row.seo_title || row.title),
    seoDescription: String(row.seo_description || row.excerpt || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    /relation .* does not exist/i.test(err.message || '') ||
    /could not find the table/i.test(err.message || '')
  );
}

async function fetchPublishedBlogsUncached(): Promise<BlogPost[]> {
  const client = createPublicReadClient();
  if (!client) return INITIAL_BLOG_POSTS;

  try {
    const nowIso = new Date().toISOString();
    const { data, error } = await client
      .from('blogs')
      .select('*')
      .or(`status.eq.published,and(status.eq.scheduled,scheduled_at.lte.${nowIso})`)
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (error) {
      if (isMissingTableError(error)) return INITIAL_BLOG_POSTS;
      return [];
    }
    if (!data || data.length === 0) return [];
    return (data as unknown as DbBlogRow[]).map(mapDbBlogToPost);
  } catch {
    return INITIAL_BLOG_POSTS;
  }
}

export const getPublishedBlogs = unstable_cache(
  fetchPublishedBlogsUncached,
  ['zc-public-blogs'],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.blogs],
  },
);

export async function getPublishedBlogBySlug(slug: string): Promise<BlogPost | null> {
  const posts = await getPublishedBlogs();
  return posts.find((p) => p.slug === slug) ?? null;
}

export async function getLatestPublishedBlogs(limit = 4): Promise<BlogPost[]> {
  const posts = await getPublishedBlogs();
  return posts.slice(0, limit);
}
