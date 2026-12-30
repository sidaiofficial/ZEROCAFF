import { redirect } from 'next/navigation';
import { getSessionUser, getUserProfile } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import DashboardView from '@/components/admin/dashboard-view';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  // Require an authenticated admin session in production.
  if (process.env.NODE_ENV === 'production' && isSupabaseConfigured()) {
    const user = await getSessionUser();
    if (!user) redirect('/admin/login');
    const profile = await getUserProfile(user);
    if (profile?.role !== 'admin') redirect('/admin/login?error=unauthorized');
  }

  return <DashboardView />;
}
