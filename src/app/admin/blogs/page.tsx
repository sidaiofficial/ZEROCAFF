'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BLOG_CATEGORIES, estimateReadingTimeMinutes, slugifyBlogTitle, type BlogPost, type BlogStatus } from '@/lib/blog/types';
import { sanitizeBlogHtml } from '@/lib/blog/sanitize';
import BlogRichEditor from '@/components/admin/blog-editor';
import { useAdmin } from '@/components/admin/admin-context';

type FormState = {
  id: string | null;
  title: string;
  subtitle: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  featuredImageAlt: string;
  category: string;
  tagsText: string;
  authorName: string;
  status: BlogStatus;
  scheduledAt: string;
  seoTitle: string;
  seoDescription: string;
};

const EMPTY_FORM: FormState = {
  id: null,
  title: '',
  subtitle: '',
  slug: '',
  excerpt: '',
  contentHtml: '<p>Start writing your ZEROCAFF article here...</p>',
  featuredImage: '/images/zerocaff-pouch-front.webp',
  featuredImageAlt: '',
  category: 'Coffee Culture',
  tagsText: 'ZEROCAFF, caffeine-free coffee',
  authorName: 'ZEROCAFF Editorial',
  status: 'draft',
  scheduledAt: '',
  seoTitle: '',
  seoDescription: '',
};

export default function AdminBlogsPage() {
  const { notify } = useAdmin();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationError, setMigrationError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BlogStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [editorOpen, setEditorOpen] = useState(false);
  const [previewPost, setPreviewPost] = useState<{ title: string; subtitle: string; image: string; author: string; category: string; html: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  async function loadBlogs() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/blogs', { cache: 'no-store' });
      const data = (await res.json()) as { posts?: BlogPost[]; error?: string; migrationRequired?: boolean };
      if (!res.ok) {
        if (data.migrationRequired) setMigrationError(data.error || 'Run the blogs SQL migration.');
        else notify(data.error || 'Could not load blog posts.', 'error');
        setPosts([]);
        return;
      }
      setMigrationError('');
      setPosts(data.posts ?? []);
    } catch {
      notify('Network error loading blog posts.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBlogs();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, search, statusFilter, categoryFilter]);

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  }

  function openEdit(post: BlogPost) {
    setForm({
      id: post.id,
      title: post.title,
      subtitle: post.subtitle,
      slug: post.slug,
      excerpt: post.excerpt,
      contentHtml: post.contentHtml,
      featuredImage: post.featuredImage,
      featuredImageAlt: post.featuredImageAlt,
      category: post.category,
      tagsText: post.tags.join(', '),
      authorName: post.authorName,
      status: post.status,
      scheduledAt: post.scheduledAt ? post.scheduledAt.slice(0, 16) : '',
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
    });
    setEditorOpen(true);
  }

  async function uploadImageFile(file: File): Promise<string | null> {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/blogs/upload', { method: 'POST', body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      notify(data.error || 'Image upload failed.', 'error');
      return null;
    }
    notify('Image uploaded to storage.', 'success');
    return data.url;
  }

  async function handleCoverUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadImageFile(file);
      if (url) setForm((prev) => ({ ...prev, featuredImage: url }));
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleSave(e: FormEvent<HTMLFormElement>, overrideStatus?: BlogStatus) {
    e.preventDefault();
    const targetStatus = overrideStatus || form.status;
    if (form.title.trim().length < 3) {
      notify('Title must be at least 3 characters.', 'error');
      return;
    }
    if (targetStatus === 'scheduled' && !form.scheduledAt) {
      notify('Choose a scheduled publish date and time.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        slug: form.slug.trim() || slugifyBlogTitle(form.title),
        excerpt: form.excerpt.trim(),
        contentHtml: form.contentHtml,
        featuredImage: form.featuredImage.trim(),
        featuredImageAlt: form.featuredImageAlt.trim() || form.title.trim(),
        category: form.category,
        tags: form.tagsText,
        authorName: form.authorName.trim() || 'ZEROCAFF Editorial',
        status: targetStatus,
        scheduledAt: targetStatus === 'scheduled' ? new Date(form.scheduledAt).toISOString() : null,
        seoTitle: form.seoTitle.trim() || form.title.trim(),
        seoDescription: form.seoDescription.trim() || form.excerpt.trim(),
      };

      const url = form.id ? `/api/admin/blogs/${form.id}` : '/api/admin/blogs';
      const method = form.id ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { post?: BlogPost; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not save blog post.');

      notify(
        form.id
          ? `Blog updated (${targetStatus}).`
          : `Blog created (${targetStatus}).`,
        'success',
      );
      setEditorOpen(false);
      await loadBlogs();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(post: BlogPost) {
    const next: BlogStatus = post.status === 'published' ? 'draft' : 'published';
    const res = await fetch(`/api/admin/blogs/${post.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      notify(data.error || 'Could not update status.', 'error');
      return;
    }
    notify(next === 'published' ? 'Article published.' : 'Moved to draft.', 'success');
    await loadBlogs();
  }

  async function handleDelete(post: BlogPost) {
    if (!window.confirm(`Delete "${post.title}" permanently? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/blogs/${post.id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      notify(data.error || 'Delete failed.', 'error');
      return;
    }
    notify('Blog post deleted.', 'success');
    await loadBlogs();
  }

  const counts = {
    total: posts.length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
    scheduled: posts.filter((p) => p.status === 'scheduled').length,
  };

  return (
    <div>
      <div className="zc-page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 22 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, color: '#f5f3ec' }}>Blog Management</h1>
          <p style={{ margin: '6px 0 0', fontSize: 12.5, color: '#a69d8b' }}>
            Create, edit, schedule, upload images, and publish SEO articles for the ZEROCAFF Journal.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/blog" target="_blank" className="zc-btn">
            <Eye size={14} /> View Public Blog
          </Link>
          <button type="button" className="zc-btn zc-btn-gold" onClick={openCreate} disabled={Boolean(migrationError)}>
            <Plus size={14} /> New Blog Post
          </button>
        </div>
      </div>

      {migrationError && (
        <div
          className="zc-card"
          style={{
            marginBottom: 18,
            borderColor: 'rgba(234,179,8,.45)',
            background: 'rgba(201,168,73,.08)',
            color: '#f6dfa0',
            fontSize: 13,
            lineHeight: 1.65,
          }}
        >
          <strong>One-time database migration needed:</strong> {migrationError}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14, marginBottom: 18 }}>
        <div className="zc-card"><span style={{ fontSize: 10, color: '#a69d8b', textTransform: 'uppercase', letterSpacing: 1.4 }}>Total Posts</span><strong style={{ display: 'block', fontSize: 26, color: '#f5f3ec', marginTop: 6 }}>{counts.total}</strong></div>
        <div className="zc-card"><span style={{ fontSize: 10, color: '#a69d8b', textTransform: 'uppercase', letterSpacing: 1.4 }}>Published</span><strong style={{ display: 'block', fontSize: 26, color: '#4ade80', marginTop: 6 }}>{counts.published}</strong></div>
        <div className="zc-card"><span style={{ fontSize: 10, color: '#a69d8b', textTransform: 'uppercase', letterSpacing: 1.4 }}>Drafts</span><strong style={{ display: 'block', fontSize: 26, color: '#c9a849', marginTop: 6 }}>{counts.draft}</strong></div>
        <div className="zc-card"><span style={{ fontSize: 10, color: '#a69d8b', textTransform: 'uppercase', letterSpacing: 1.4 }}>Scheduled</span><strong style={{ display: 'block', fontSize: 26, color: '#60a5fa', marginTop: 6 }}>{counts.scheduled}</strong></div>
      </div>

      <div className="zc-card" style={{ marginBottom: 18, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#c9a849' }} />
          <input
            className="zc-input"
            style={{ width: '100%', paddingLeft: 34 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, slug, or tag..."
          />
        </div>
        <select className="zc-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'ALL' | BlogStatus)}>
          <option value="ALL">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
        </select>
        <select className="zc-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="ALL">All Categories</option>
          {BLOG_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="zc-card" style={{ overflowX: 'auto' }}>
        {loading ? (
          <p style={{ color: '#a69d8b', padding: 20 }}>Loading articles...</p>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 36, color: '#a69d8b' }}>
            <FileText size={28} style={{ color: '#c9a849', marginBottom: 10 }} />
            <p style={{ margin: 0 }}>{migrationError ? 'Run the blogs migration to manage live posts.' : 'No blog posts match your filters.'}</p>
          </div>
        ) : (
          <table className="zc-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Article</th>
                <th>Category</th>
                <th>Status</th>
                <th>Read Time</th>
                <th>Published / Updated</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((post) => (
                <tr key={post.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Image
                        src={post.featuredImage}
                        alt={post.featuredImageAlt}
                        width={56}
                        height={40}
                        unoptimized={post.featuredImage.startsWith('http')}
                        style={{ objectFit: 'cover', borderRadius: 4, border: '1px solid rgba(201,168,73,.25)', background: '#080808', flexShrink: 0 }}
                      />
                      <div>
                        <strong style={{ color: '#f5f3ec', display: 'block', fontSize: 13 }}>{post.title}</strong>
                        <small style={{ color: '#8a8478' }}>/blog/{post.slug}</small>
                      </div>
                    </div>
                  </td>
                  <td>{post.category}</td>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontSize: 10.5,
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        background:
                          post.status === 'published'
                            ? 'rgba(34,197,94,.14)'
                            : post.status === 'scheduled'
                              ? 'rgba(96,165,250,.14)'
                              : 'rgba(201,168,73,.14)',
                        color:
                          post.status === 'published'
                            ? '#86efac'
                            : post.status === 'scheduled'
                              ? '#93c5fd'
                              : '#e6ca77',
                      }}
                    >
                      {post.status === 'scheduled' && <CalendarClock size={11} />}
                      {post.status === 'published' && <CheckCircle2 size={11} />}
                      {post.status}
                    </span>
                  </td>
                  <td>{post.readingTimeMin} min</td>
                  <td style={{ fontSize: 12, color: '#a69d8b' }}>
                    {post.status === 'scheduled' && post.scheduledAt
                      ? `Sched: ${new Date(post.scheduledAt).toLocaleString()}`
                      : post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString()
                        : new Date(post.updatedAt).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="zc-btn"
                        style={{ padding: '5px 9px', fontSize: 11 }}
                        title="Preview"
                        onClick={() =>
                          setPreviewPost({
                            title: post.title,
                            subtitle: post.subtitle,
                            image: post.featuredImage,
                            author: post.authorName,
                            category: post.category,
                            html: post.contentHtml,
                          })
                        }
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        type="button"
                        className="zc-btn"
                        style={{ padding: '5px 9px', fontSize: 11 }}
                        title="Edit"
                        onClick={() => openEdit(post)}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="zc-btn"
                        style={{ padding: '5px 10px', fontSize: 11 }}
                        onClick={() => togglePublish(post)}
                      >
                        {post.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="zc-btn"
                        style={{ padding: '5px 9px', fontSize: 11, color: '#fca5a5', borderColor: 'rgba(239,68,68,.35)' }}
                        title="Delete"
                        onClick={() => handleDelete(post)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / Edit Modal */}
      {editorOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(0,0,0,.78)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
        >
          <form
            onSubmit={(e) => handleSave(e)}
            style={{
              width: '100%',
              maxWidth: 940,
              maxHeight: '92svh',
              overflowY: 'auto',
              background: '#0d0c0a',
              border: '1px solid rgba(201,168,73,.48)',
              borderRadius: 8,
              padding: 24,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ margin: 0, fontSize: 20, color: '#f5f3ec' }}>
                {form.id ? 'Edit Blog Post' : 'Create New Blog Post'}
              </h2>
              <button type="button" className="zc-icon-btn" onClick={() => setEditorOpen(false)} aria-label="Close editor">
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
              <div className="zc-field">
                <label>Blog Title *</label>
                <input
                  className="zc-input"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: prev.id ? prev.slug : slugifyBlogTitle(nextTitle),
                    }));
                  }}
                />
              </div>
              <div className="zc-field">
                <label>URL Slug *</label>
                <input
                  className="zc-input"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: slugifyBlogTitle(e.target.value) }))}
                />
              </div>
            </div>

            <div className="zc-field">
              <label>Subtitle</label>
              <input
                className="zc-input"
                value={form.subtitle}
                onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
              <div className="zc-field">
                <label>Category</label>
                <select className="zc-select" value={form.category} onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}>
                  {BLOG_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="zc-field">
                <label>Author Name</label>
                <input className="zc-input" value={form.authorName} onChange={(e) => setForm((prev) => ({ ...prev, authorName: e.target.value }))} />
              </div>
              <div className="zc-field">
                <label>Status</label>
                <select className="zc-select" value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as BlogStatus }))}>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published</option>
                </select>
              </div>
              {form.status === 'scheduled' && (
                <div className="zc-field">
                  <label>Publish Date &amp; Time *</label>
                  <input
                    type="datetime-local"
                    className="zc-input"
                    required
                    value={form.scheduledAt}
                    onChange={(e) => setForm((prev) => ({ ...prev, scheduledAt: e.target.value }))}
                  />
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
              <div className="zc-field">
                <label>Featured Image URL</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="zc-input"
                    style={{ flex: 1 }}
                    value={form.featuredImage}
                    onChange={(e) => setForm((prev) => ({ ...prev, featuredImage: e.target.value }))}
                  />
                  <label className="zc-btn" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    <Upload size={13} /> {uploadingCover ? '...' : 'Upload'}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" style={{ display: 'none' }} onChange={handleCoverUpload} />
                  </label>
                </div>
              </div>
              <div className="zc-field">
                <label>Image Alt Text</label>
                <input
                  className="zc-input"
                  value={form.featuredImageAlt}
                  onChange={(e) => setForm((prev) => ({ ...prev, featuredImageAlt: e.target.value }))}
                  placeholder="Describe the featured image for SEO"
                />
              </div>
            </div>

            <div className="zc-field">
              <label>Tags (comma-separated)</label>
              <input className="zc-input" value={form.tagsText} onChange={(e) => setForm((prev) => ({ ...prev, tagsText: e.target.value }))} />
            </div>

            <div className="zc-field">
              <label>Short Excerpt</label>
              <textarea className="zc-input" rows={2} value={form.excerpt} onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))} />
            </div>

            <div className="zc-field">
              <label>Article Content ({estimateReadingTimeMinutes(form.contentHtml)} min read)</label>
              <BlogRichEditor
                value={form.contentHtml}
                onChange={(html) => setForm((prev) => ({ ...prev, contentHtml: html }))}
                onUploadImage={uploadImageFile}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginTop: 14 }}>
              <div className="zc-field">
                <label>SEO Meta Title</label>
                <input className="zc-input" value={form.seoTitle} onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))} placeholder="Defaults to blog title" />
              </div>
              <div className="zc-field">
                <label>SEO Meta Description</label>
                <input className="zc-input" value={form.seoDescription} onChange={(e) => setForm((prev) => ({ ...prev, seoDescription: e.target.value }))} placeholder="Defaults to excerpt" />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 18, paddingTop: 14, borderTop: '1px solid rgba(201,168,73,.2)' }}>
              <button
                type="button"
                className="zc-btn"
                onClick={() =>
                  setPreviewPost({
                    title: form.title || 'Untitled Draft',
                    subtitle: form.subtitle,
                    image: form.featuredImage || '/images/zerocaff-pouch-front.webp',
                    author: form.authorName || 'ZEROCAFF Editorial',
                    category: form.category,
                    html: form.contentHtml,
                  })
                }
              >
                <Eye size={14} /> Preview
              </button>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="zc-btn" disabled={saving} onClick={(e) => handleSave(e as unknown as FormEvent<HTMLFormElement>, 'draft')}>
                  Save Draft
                </button>
                <button type="submit" className="zc-btn zc-btn-gold" disabled={saving}>
                  {saving ? 'Saving...' : form.status === 'published' ? 'Save & Publish' : form.status === 'scheduled' ? 'Schedule Post' : 'Save Post'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Preview Modal */}
      {previewPost && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 130,
            background: 'rgba(0,0,0,.86)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPreviewPost(null);
          }}
        >
          <article
            style={{
              width: '100%',
              maxWidth: 780,
              maxHeight: '90svh',
              overflowY: 'auto',
              background: '#0d0c0a',
              border: '1px solid rgba(201,168,73,.48)',
              borderRadius: 8,
              padding: 30,
              color: '#f5f3ec',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: '#c9a849' }}>
                PREVIEW · {previewPost.category}
              </span>
              <button type="button" className="zc-icon-btn" onClick={() => setPreviewPost(null)} aria-label="Close preview">
                <X size={18} />
              </button>
            </div>
            <h2 style={{ fontFamily: 'Georgia, serif', fontWeight: 400, fontSize: 32, margin: '0 0 10px' }}>{previewPost.title}</h2>
            {previewPost.subtitle && <p style={{ color: '#b1ada4', margin: '0 0 16px', fontSize: 15 }}>{previewPost.subtitle}</p>}
            <p style={{ fontSize: 12, color: '#8a8478', margin: '0 0 18px' }}>By {previewPost.author}</p>
            <div style={{ position: 'relative', aspectRatio: '16/9', marginBottom: 22, border: '1px solid rgba(201,168,73,.25)', overflow: 'hidden', background: '#080808' }}>
              <Image src={previewPost.image} alt={previewPost.title} fill unoptimized={previewPost.image.startsWith('http')} style={{ objectFit: 'contain' }} />
            </div>
            <div
              style={{ fontSize: 15, lineHeight: 1.8, color: '#d8d3c8' }}
              dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(previewPost.html) }}
            />
          </article>
        </div>
      )}
    </div>
  );
}
