'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import AccountNav from '@/components/zc/account-nav';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

type ReviewRow = {
  id: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  created_at: string;
};

export default function AccountReviewsPage() {
  const { user, products, showToast } = useStore();
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [productSlug, setProductSlug] = useState(products[0]?.slug || 'zerocaff-pouch-250g');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!user) return;
    fetch('/api/account/reviews')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { reviews?: ReviewRow[] } | null) => setReviews(j?.reviews ?? []));
  }, [user]);

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/account/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productSlug, rating, title, body }),
    });
    const j = (await res.json()) as { review?: ReviewRow; error?: string };
    if (res.ok && j.review) {
      setReviews((p) => [j.review!, ...p]);
      setTitle('');
      setBody('');
      showToast('Review submitted for moderation');
    } else {
      setFeedback(j.error || 'Could not submit review.');
    }
  }

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="zc-acct-layout">
          <AccountNav />
          <div className="panel-card">
            <h1 className="page-serif-title" style={{ fontSize: 32, marginBottom: 20 }}>My Reviews</h1>
            {!user ? (
              <div className="empty-state-inline">
                <p className="muted-copy">Sign in to view or submit product reviews.</p>
                <Link href="/login?next=/account/reviews" className="button button-gold">Sign In</Link>
              </div>
            ) : (
              <div className="two-col-panels">
                <div className="addr-list">
                  {reviews.length === 0 ? (
                    <p className="muted-copy">No reviews submitted yet.</p>
                  ) : (
                    reviews.map((r) => (
                      <div key={r.id} className="msg-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <strong style={{ color: 'var(--gold)' }}>{'★'.repeat(r.rating)}</strong>
                          <span className="status-badge">{r.status}</span>
                        </div>
                        <strong>{r.title || 'Product Review'}</strong>
                        <p className="muted-copy" style={{ marginTop: 6 }}>{r.body}</p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={submitReview}>
                  <h2 style={{ fontSize: 20 }}>Write a Review</h2>
                  <label className="form-field"><span>Product</span><select value={productSlug} onChange={(e) => setProductSlug(e.target.value)}>{products.map((p) => <option key={p.slug} value={p.slug}>{p.name} ({p.netWeight})</option>)}</select></label>
                  <label className="form-field"><span>Rating</span><select value={rating} onChange={(e) => setRating(Number(e.target.value))}><option value={5}>5 — Excellent</option><option value={4}>4 — Good</option><option value={3}>3 — Okay</option><option value={2}>2 — Fair</option><option value={1}>1 — Poor</option></select></label>
                  <label className="form-field"><span>Headline</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Smooth evening cup" /></label>
                  <label className="form-field"><span>Review *</span><textarea required minLength={10} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share how you prepare ZEROCAFF..." /></label>
                  {feedback && <div className="inline-notice inline-notice-error">{feedback}</div>}
                  <button type="submit" className="button button-gold">Submit Review</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
