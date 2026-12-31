export type BlogStatus = 'draft' | 'scheduled' | 'published';

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  featuredImageAlt: string;
  category: string;
  tags: string[];
  authorName: string;
  status: BlogStatus;
  publishedAt: string | null;
  scheduledAt: string | null;
  readingTimeMin: number;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
};

export const BLOG_CATEGORIES = [
  'Coffee Culture',
  'Recipes',
  'Brand Story',
  'Brew Guides',
  'Home Café',
] as const;

export function estimateReadingTimeMinutes(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text ? text.split(' ').length : 0;
  return Math.max(1, Math.round(words / 200));
}

export function slugifyBlogTitle(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}
