import AuthShell from '@/components/zc/auth-shell';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Business Portal Login',
  description: 'Sign in to your ZEROCAFF business account.',
  path: '/business/login',
  noindex: true,
});

export default function BusinessLoginPage() {
  return <AuthShell mode="login" accountType="business" />;
}
