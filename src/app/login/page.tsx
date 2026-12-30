import AuthShell from '@/components/zc/auth-shell';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Login',
  description: 'Sign in to your ZEROCAFF customer account.',
  path: '/login',
  noindex: true,
});

export default function LoginPage() {
  return <AuthShell mode="login" accountType="customer" />;
}
