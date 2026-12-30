'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import AccountNav from '@/components/zc/account-nav';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';

type MsgRow = { id: string; subject: string; status: string; created_at: string };

export default function AccountSubscriptionsPage() {
  const { user } = useStore();
  const [requests, setRequests] = useState<MsgRow[]>([]);

  useEffect(() => {
    if (!user) return;
    fetch('/api/business/enquiry')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { messages?: MsgRow[] } | null) => {
        setRequests((j?.messages ?? []).filter((m) => m.subject.toUpperCase().includes('SUBSCRIPTION')));
      });
  }, [user]);

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="zc-acct-layout">
          <AccountNav />
          <div className="panel-card">
            <h1 className="page-serif-title" style={{ fontSize: 32, marginBottom: 12 }}>My Subscriptions</h1>
            <p className="muted-copy" style={{ marginBottom: 22 }}>Track your recurring ZEROCAFF delivery schedules and requests.</p>
            {!user ? (
              <div className="empty-state-inline">
                <p className="muted-copy">Sign in to view your subscription schedules.</p>
                <Link href="/login?next=/account/subscriptions" className="button button-gold">Sign In</Link>
              </div>
            ) : requests.length === 0 ? (
              <div className="empty-state-inline">
                <p className="muted-copy">No active subscription requests yet.</p>
                <Link href="/subscriptions" className="button button-gold">Request a Subscription</Link>
              </div>
            ) : (
              <div className="addr-list">
                {requests.map((r) => (
                  <div key={r.id} className="msg-item">
                    <strong>{r.subject}</strong>
                    <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)' }}>
                      <span>{new Date(r.created_at).toLocaleDateString()}</span>
                      <span className="status-badge">{r.status}</span>
                    </div>
                  </div>
                ))}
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
