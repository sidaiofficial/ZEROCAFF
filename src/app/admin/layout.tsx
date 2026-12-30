import type { Metadata } from 'next';
import { getSessionUser, getUserProfile } from '@/lib/auth';
import { getSystemHealth } from '@/lib/admin/server-health';
import type { AdminBootstrapMeta } from '@/lib/admin/types';
import { AdminProvider } from '@/components/admin/admin-context';
import AdminShell from '@/components/admin/admin-shell';
import './admin.css';

export const metadata: Metadata = {
  title: {
    default: 'Admin Console',
    template: '%s | ZEROCAFF Admin',
  },
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, health] = await Promise.all([getSessionUser(), getSystemHealth()]);
  const profile = await getUserProfile(user);
  const isAdmin = profile?.role === 'admin';
  const liveReady = Boolean(isAdmin && health.supabase.schemaReady);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Super Admin';
  const initials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'SA';

  const meta: AdminBootstrapMeta = {
    mode: liveReady ? 'live' : 'preview',
    isAuthenticated: Boolean(user),
    isAdmin,
    userEmail: user?.email || 'admin@zerocaff.in',
    userName: displayName,
    userInitials: initials,
    userRole: isAdmin ? 'Super Admin' : 'Preview Mode',
    health,
    schemaMissingTables: health.supabase.connected && !health.supabase.schemaReady,
  };

  return (
    <AdminProvider initialMeta={meta}>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
