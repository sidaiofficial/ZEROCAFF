import AuthShell from '@/components/zc/auth-shell';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Forgot Password',
  description: 'Reset your ZEROCAFF account password.',
  path: '/forgot-password',
  noindex: true,
});

export default function ForgotPasswordPage() {
  return <AuthShell mode="forgot" accountType="customer" />;
}
