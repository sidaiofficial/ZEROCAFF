export const siteConfig = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || 'ZEROCAFF',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://zerocaff.in').replace(/\/$/, ''),
  baseCurrency: 'INR' as const,
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'hello@zerocaff.in',
  legalEntity: process.env.NEXT_PUBLIC_LEGAL_ENTITY || 'ZEROCAFF',
  businessAddress: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || 'India',
  policyEffectiveDate: process.env.NEXT_PUBLIC_POLICY_EFFECTIVE_DATE || 'December 29, 2026',
  tagline: 'Say no to caffeine. Keep the ritual.',
};

export function absoluteUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${siteConfig.url}${cleanPath}`;
}
