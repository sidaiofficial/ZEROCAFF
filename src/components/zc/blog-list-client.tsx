'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, Clock, Search } from 'lucide-react';
import { BLOG_CATEGORIES, type BlogPost } from '@/lib/blog/types';

export default function BlogListClient({ posts }: { posts: BlogPost[] }) {
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, category, query]);

  return (
    <div>
      <div className="zc-shop-toolbar">
        <label className="zc-shop-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipes, guides, or stories..."
            aria-label="Search blog articles"
          />
        </label>
        <div className="zc-shop-filters">
          <button
            type="button"
            className={`chip-btn ${category === 'ALL' ? 'is-gold-active' : ''}`}
            onClick={() => setCategory('ALL')}
          >
            All ({posts.length})
          </button>
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip-btn ${category === cat ? 'is-gold-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: 48 }}>
          <p className="muted-copy" style={{ margin: 0 }}>
            No published articles match your search.
          </p>
        </div>
      ) : (
        <div className="zc-blog-grid">
          {filtered.map((post) => (
            <article key={post.slug} className="zc-blog-card">
              <Link href={`/blog/${post.slug}`} className="zc-blog-card-media">
                <Image
                  src={post.featuredImage}
                  alt={post.featuredImageAlt}
                  fill
                  sizes="(max-width: 768px) 92vw, (max-width: 1200px) 46vw, 31vw"
                  unoptimized={post.featuredImage.startsWith('http')}
                  style={{ objectFit: 'contain', padding: 14 }}
                />
                <span className="zc-blog-card-cat">{post.category}</span>
              </Link>
              <div className="zc-blog-card-body">
                <div className="zc-blog-meta-row">
                  <span>{post.authorName}</span>
                  <span>·</span>
                  <span>
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'Published'}
                  </span>
                  <span>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} aria-hidden="true" />
                    {post.readingTimeMin} min read
                  </span>
                </div>
                <h2>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p>{post.excerpt}</p>
                <Link href={`/blog/${post.slug}`} className="zc-card-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Read Article <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
