import AuthShell from '@/components/zc/auth-shell';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Business Registration',
  description: 'Register a ZEROCAFF business account for wholesale, distribution, private label, and export enquiries.',
  path: '/business/register',
  noindex: true,
});

export default function BusinessRegisterPage() {
  return <AuthShell mode="register" accountType="business" />;
}
