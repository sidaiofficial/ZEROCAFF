'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Briefcase, Globe2, PackageCheck, FileText, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { useStore } from '@/components/store-context';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';

type LeadRow = {
  id: string;
  country_code: string;
  company_name: string;
  lead_type: string;
  estimated_monthly_units: number;
  status: string;
  notes: string;
  created_at: string;
};

type MessageRow = {
  id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

export default function BusinessDashboardPage() {
  const router = useRouter();
  const { user, refreshUser, showToast, hydrated } = useStore();
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loading = Boolean(hydrated && user && loadedUserId !== user.id);

  useEffect(() => {
    if (!hydrated || !user) return;
    let active = true;
    fetch('/api/business/enquiry')
      .then(async (res) => {
        const data = (await res.json()) as { leads?: LeadRow[]; messages?: MessageRow[]; error?: string };
        if (!res.ok) throw new Error(data.error || 'Could not load business enquiries.');
        if (active) {
          setLeads(data.leads ?? []);
          setMessages(data.messages ?? []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load business enquiries.');
      })
      .finally(() => {
        if (active) setLoadedUserId(user.id);
      });
    return () => {
      active = false;
    };
  }, [hydrated, user]);

  async function handleSignOut() {
    if (isSupabaseClientConfigured()) {
      const supabase = createSupabaseBrowser();
      await supabase.auth.signOut();
    }
    await refreshUser();
    showToast('Signed out');
    router.push('/business');
  }

  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="page-shell section-pad-tight">
        <div className="account-header-row" style={{ marginBottom: 24 }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              <span />
              BUSINESS PORTAL
            </p>
            <h1 className="page-serif-title" style={{ margin: 0 }}>
              Trade Dashboard
            </h1>
          </div>
          {user && (
            <button type="button" className="button button-outline" onClick={handleSignOut}>
              <LogOut size={15} />
              Sign Out
            </button>
          )}
        </div>

        {!user ? (
          <div className="panel-card" style={{ maxWidth: 620 }}>
            <h2>Sign in to view your business workspace</h2>
            <p className="muted-copy" style={{ marginBottom: 20, lineHeight: 1.7 }}>
              Track wholesale enquiries, distributor applications, export requests, and commercial quotes linked to your business email.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/business/login" className="button button-gold">
                Business Sign In
                <ArrowRight size={15} />
              </Link>
              <Link href="/business/register" className="button button-outline">
                Register Business Account
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="zc-editorial-grid" style={{ marginBottom: 28 }}>
              <Link href="/business/request-quote" className="zc-editorial-card">
                <div className="zc-editorial-card-top">
                  <FileText size={18} color="#c9a849" />
                  <span className="zc-editorial-tag">ACTION</span>
                </div>
                <h3>New Quote Request</h3>
                <p>Submit an RFQ for wholesale cartons, private label runs, or export freight.</p>
              </Link>
              <Link href="/business/wholesale" className="zc-editorial-card">
                <div className="zc-editorial-card-top">
                  <PackageCheck size={18} color="#c9a849" />
                  <span className="zc-editorial-tag">SUPPLY</span>
                </div>
                <h3>Wholesale Supply</h3>
                <p>Review SKU formats and request current case pricing for retail or hospitality.</p>
              </Link>
              <Link href="/business/distributor" className="zc-editorial-card">
                <div className="zc-editorial-card-top">
                  <Briefcase size={18} color="#c9a849" />
                  <span className="zc-editorial-tag">PARTNER</span>
                </div>
                <h3>Distributor Desk</h3>
                <p>Apply for country-level import and distribution rights.</p>
              </Link>
              <Link href="/countries" className="zc-editorial-card">
                <div className="zc-editorial-card-top">
                  <Globe2 size={18} color="#c9a849" />
                  <span className="zc-editorial-tag">195 MARKETS</span>
                </div>
                <h3>Country Directory</h3>
                <p>Inspect shipping zones, local currencies, and HS classification by market.</p>
              </Link>
            </div>

            {error && <div className="inline-notice inline-notice-error" style={{ marginBottom: 20 }}>{error}</div>}

            <div className="panel-card" style={{ marginBottom: 24 }}>
              <h2>Commercial Leads &amp; Applications ({leads.length})</h2>
              {loading ? (
                <p className="muted-copy">Loading enquiries...</p>
              ) : leads.length === 0 ? (
                <p className="muted-copy">
                  No commercial leads submitted under <strong>{user.email}</strong> yet. Use{' '}
                  <Link href="/business/request-quote" className="gold-inline-link">Request a Quote</Link> to start a new enquiry.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="zc-compare-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Company</th>
                        <th>Type</th>
                        <th>Market</th>
                        <th>Est. Units</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leads.map((row) => (
                        <tr key={row.id}>
                          <td>{new Date(row.created_at).toLocaleDateString()}</td>
                          <td>{row.company_name}</td>
                          <td style={{ textTransform: 'capitalize' }}>{row.lead_type.replace('_', ' ')}</td>
                          <td>{row.country_code}</td>
                          <td>{row.estimated_monthly_units || '—'}</td>
                          <td><span className="zc-editorial-tag">{row.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="panel-card">
              <h2>Trade Messages ({messages.length})</h2>
              {loading ? (
                <p className="muted-copy">Loading messages...</p>
              ) : messages.length === 0 ? (
                <p className="muted-copy">No trade messages found for your account email yet.</p>
              ) : (
                <div className="zc-editorial-grid">
                  {messages.map((m) => (
                    <article key={m.id} className="zc-editorial-card">
                      <div className="zc-editorial-card-top">
                        <span className="zc-editorial-num">{new Date(m.created_at).toLocaleDateString()}</span>
                        <span className="zc-editorial-tag">{m.status}</span>
                      </div>
                      <h3>{m.subject}</h3>
                      <p style={{ whiteSpace: 'pre-line' }}>{m.message}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
