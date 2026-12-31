import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, Clock, UserRound } from 'lucide-react';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BlogShareBar from '@/components/zc/blog-share-bar';
import { sanitizeBlogHtml } from '@/lib/blog/sanitize';
import { getPublishedBlogBySlug, getPublishedBlogs } from '@/lib/blog/server';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { siteConfig } from '@/lib/site';

export const revalidate = 300;

export async function generateStaticParams() {
  const posts = await getPublishedBlogs();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);
  if (!post) return { title: 'Article Not Found', robots: { index: false, follow: false } };

  const canonical = `/blog/${post.slug}`;
  const fullImg = post.featuredImage.startsWith('http')
    ? post.featuredImage
    : `${siteConfig.url}${post.featuredImage}`;

  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    alternates: { canonical },
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      url: `${siteConfig.url}${canonical}`,
      type: 'article',
      publishedTime: post.publishedAt || undefined,
      authors: [post.authorName],
      tags: post.tags,
      images: [{ url: fullImg, alt: post.featuredImageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      images: [fullImg],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getPublishedBlogBySlug(slug),
    getPublishedBlogs(),
  ]);

  if (!post) notFound();

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const fullUrl = `${siteConfig.url}/blog/${post.slug}`;
  const fullImg = post.featuredImage.startsWith('http')
    ? post.featuredImage
    : `${siteConfig.url}${post.featuredImage}`;

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path: `/blog/${post.slug}` },
  ];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    image: [fullImg],
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt || post.publishedAt || post.createdAt,
    author: { '@type': 'Organization', name: post.authorName },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: { '@type': 'ImageObject', url: `${siteConfig.url}/images/zerocaff-logo.png` },
    },
    mainEntityOfPage: fullUrl,
  };

  return (
    <main className="zc-page-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <SiteHeader />

      <article className="zc-blog-article">
        <div className="zc-page-hero section-pad-tight">
          <nav className="zc-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true"> / </span>
            <Link href="/blog">Blog</Link>
            <span aria-hidden="true"> / </span>
            <span className="is-current">{post.category}</span>
          </nav>

          <div style={{ maxWidth: 860 }}>
            <p className="eyebrow">
              <span />
              {post.category.toUpperCase()}
            </p>
            <h1 style={{ fontSize: 'clamp(32px, 4.4vw, 54px)', lineHeight: 1.1 }}>{post.title}</h1>
            {post.subtitle && <p className="zc-page-intro" style={{ maxWidth: 740 }}>{post.subtitle}</p>}

            <div className="zc-blog-article-meta">
              <span><UserRound size={14} aria-hidden="true" /> {post.authorName}</span>
              {post.publishedAt && (
                <span>
                  <CalendarDays size={14} aria-hidden="true" />{' '}
                  {new Date(post.publishedAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              )}
              <span><Clock size={14} aria-hidden="true" /> {post.readingTimeMin} min read</span>
            </div>
          </div>
        </div>

        <div className="section-pad-tight" style={{ maxWidth: 860, margin: '0 auto' }}>
          <div className="zc-blog-cover">
            <Image
              src={post.featuredImage}
              alt={post.featuredImageAlt}
              fill
              priority
              unoptimized={post.featuredImage.startsWith('http')}
              sizes="(max-width: 900px) 92vw, 820px"
              style={{ objectFit: 'contain', padding: 18 }}
            />
          </div>

          <div
            className="zc-blog-prose"
            dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(post.contentHtml) }}
          />

          {post.tags.length > 0 && (
            <div className="zc-blog-tags">
              {post.tags.map((tag) => (
                <span key={tag} className="zc-editorial-tag">#{tag}</span>
              ))}
            </div>
          )}

          <BlogShareBar title={post.title} url={fullUrl} />

          <div className="zc-cta-banner" style={{ marginTop: 40 }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span />
                EXPLORE ZEROCAFF
              </p>
              <h2>Bring the caffeine-free ritual home.</h2>
              <p>Shop the 250 g signature pouch and 100 g everyday jar — crafted in India and shipped across 195 countries.</p>
            </div>
            <div className="zc-cta-banner-actions">
              <Link href="/shop" className="button button-gold">Shop Collection</Link>
              <Link href="/product/zerocaff-pouch-250g" className="button button-outline">250 g Pouch</Link>
            </div>
          </div>

          <div style={{ marginTop: 28 }}>
            <Link href="/blog" className="zc-card-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ArrowLeft size={14} /> Back to All Articles
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section-pad-tight" style={{ borderTop: '1px solid rgba(201,168,73,.22)' }}>
          <h2 className="zc-section-h2">More from the Journal</h2>
          <div className="zc-blog-grid">
            {related.map((r) => (
              <article key={r.slug} className="zc-blog-card">
                <Link href={`/blog/${r.slug}`} className="zc-blog-card-media">
                  <Image
                    src={r.featuredImage}
                    alt={r.featuredImageAlt}
                    fill
                    unoptimized={r.featuredImage.startsWith('http')}
                    sizes="(max-width: 768px) 92vw, 31vw"
                    style={{ objectFit: 'contain', padding: 12 }}
                  />
                  <span className="zc-blog-card-cat">{r.category}</span>
                </Link>
                <div className="zc-blog-card-body">
                  <h3><Link href={`/blog/${r.slug}`}>{r.title}</Link></h3>
                  <Link href={`/blog/${r.slug}`} className="zc-card-link">Read Article →</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
