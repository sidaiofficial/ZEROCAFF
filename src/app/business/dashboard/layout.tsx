import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Business Dashboard',
  robots: { index: false, follow: false },
};

export default function BusinessDashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
