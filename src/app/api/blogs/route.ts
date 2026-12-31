import { NextRequest, NextResponse } from 'next/server';
import { getPublishedBlogs } from '@/lib/blog/server';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const limitParam = Number(request.nextUrl.searchParams.get('limit') || 0);
  const category = request.nextUrl.searchParams.get('category') || '';
  let posts = await getPublishedBlogs();
  if (category && category !== 'ALL') {
    posts = posts.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (limitParam > 0 && Number.isFinite(limitParam)) {
    posts = posts.slice(0, Math.min(50, Math.floor(limitParam)));
  }

  return NextResponse.json(
    { posts },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    },
  );
}
