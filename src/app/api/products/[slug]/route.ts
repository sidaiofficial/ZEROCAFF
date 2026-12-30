import { NextRequest, NextResponse } from 'next/server';
import { getServerProductBySlug } from '@/lib/server-data';

export const runtime = 'nodejs';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const product = await getServerProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
  return NextResponse.json({ product });
}
