import AuthShell from '@/components/zc/auth-shell';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Register',
  description: 'Create a ZEROCAFF customer account for faster checkout and order tracking.',
  path: '/register',
  noindex: true,
});

export default function RegisterPage() {
  return <AuthShell mode="register" accountType="customer" />;
}
