import { redirect } from 'next/navigation';
import { getSessionUser, getUserProfile } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import DashboardView from '@/components/admin/dashboard-view';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  // In production, strictly require an authenticated admin session.
  // In local development, allow viewing the clearly-labeled Demo Preview Mode before SQL/account setup.
  if (process.env.NODE_ENV === 'production' && isSupabaseConfigured()) {
    const user = await getSessionUser();
    if (!user) redirect('/admin/login');
    const profile = await getUserProfile(user);
    if (profile?.role !== 'admin') redirect('/admin/login?error=unauthorized');
  }

  return <DashboardView />;
}
