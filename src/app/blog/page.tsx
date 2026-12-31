import Link from 'next/link';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import BlogListClient from '@/components/zc/blog-list-client';
import { getPublishedBlogs } from '@/lib/blog/server';
import { buildBreadcrumbJsonLd, buildSeoMetadata } from '@/lib/seo';
import { siteConfig } from '@/lib/site';

export const revalidate = 300;

export const metadata = buildSeoMetadata({
  title: 'Journal & Blog',
  description:
    'Explore ZEROCAFF stories, caffeine-free coffee culture, café-style home recipes, brewing tips, and packaging insights.',
  path: '/blog',
});

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Blog', path: '/blog' },
];

export default async function BlogListingPage() {
  const posts = await getPublishedBlogs();

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${siteConfig.name} Journal`,
    url: `${siteConfig.url}/blog`,
    description: 'Recipes, stories, brewing tips, and everyday caffeine-free coffee inspiration from ZEROCAFF.',
    blogPost: posts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      url: `${siteConfig.url}/blog/${p.slug}`,
      datePublished: p.publishedAt || p.createdAt,
      author: { '@type': 'Person', name: p.authorName },
    })),
  };

  return (
    <main className="zc-page-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <SiteHeader />

      <section className="zc-page-hero section-pad-tight">
        <nav className="zc-breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((b, i) => (
            <span key={b.path}>
              {i > 0 && <span aria-hidden="true"> / </span>}
              {i === breadcrumbs.length - 1 ? <span className="is-current">{b.name}</span> : <Link href={b.path}>{b.name}</Link>}
            </span>
          ))}
        </nav>
        <div className="zc-page-hero-single">
          <p className="eyebrow">
            <span />
            THE ZEROCAFF JOURNAL
          </p>
          <h1>
            Stories, recipes &amp; <em>coffee rituals.</em>
          </h1>
          <p className="zc-page-intro">
            Thoughtful guides on caffeine-free coffee culture, café-style recipes you can make at home, verified ingredient notes, and everyday brewing inspiration.
          </p>
        </div>
      </section>

      <section className="section-pad-tight">
        <BlogListClient posts={posts} />
      </section>

      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
