import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/lib/site';

const policyContent: Record<
  'privacy' | 'terms' | 'cookies' | 'shipping' | 'refunds',
  { title: string; intro: string; sections: { id?: string; heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy notice',
    intro: `${siteConfig.legalEntity} respects your privacy and handles personal data transparently across India and international markets where we deliver.`,
    sections: [
      {
        heading: 'Who operates this store',
        body: `This storefront is operated by ${siteConfig.legalEntity} (${siteConfig.businessAddress}). For privacy or data requests, contact ${siteConfig.supportEmail}.`,
      },
      {
        heading: 'Information we collect',
        body: 'When you browse, create an account, subscribe to updates, contact support, or place an order, we collect only the information needed to fulfil the request: name, email, phone number, delivery address, order items, and essential technical logs.',
      },
      {
        heading: 'Infrastructure and payment processors',
        body: 'We rely on trusted processors to operate reliably: our encrypted cloud database, authentication, and media hosting provider, Resend (transactional and double opt-in newsletter emails), Razorpay (PCI-DSS compliant payment processing), and Vercel (global CDN and hosting). We never store full card numbers on our servers.',
      },
      {
        heading: 'Retention and your rights',
        body: 'Order and tax records are retained as required by applicable accounting and commercial laws. Marketing emails use double opt-in and include one-click unsubscribe links. You may request access, correction, export, or deletion of your account data by emailing us.',
      },
      {
        heading: 'Cookies and local storage',
        body: 'We use essential session cookies for secure sign-in and local browser storage for your shopping bag, preferred language, and display currency. No invasive third-party ad trackers are loaded.',
      },
    ],
  },
  terms: {
    title: 'Terms of sale',
    intro: `These terms govern purchases placed on ${siteConfig.url.replace(/^https?:\/\//, '')} operated by ${siteConfig.legalEntity}.`,
    sections: [
      {
        heading: 'Order acceptance and availability',
        body: 'All orders are subject to live inventory confirmation. Placing an order creates an order reference; online orders are confirmed once payment is captured and verified by Razorpay, while eligible India Cash on Delivery orders are confirmed upon submission.',
      },
      {
        heading: 'Product details, allergens, and pricing',
        body: 'Product weights, ingredients, and allergen notices are listed on each product page. Current blend contains milk protein. Domestic India prices represent MRP inclusive of applicable GST. Displayed international currencies convert from INR using live daily FX snapshots computed server-side at checkout.',
      },
      {
        heading: 'Payments and security',
        body: 'Online payments are processed through Razorpay supporting UPI, domestic and international cards, and netbanking. Cash on Delivery is offered exclusively on eligible domestic India shipping zones. We reserve the right to cancel orders exhibiting fraudulent activity or manifest pricing errors.',
      },
      {
        heading: 'Intellectual property and governing law',
        body: 'All brand marks, product photography, videos, and editorial copy belong to their respective rights holders. Nothing in these terms limits mandatory consumer protections available to buyers under applicable local law.',
      },
      {
        heading: 'Customer support',
        body: `Questions about these terms can be directed to ${siteConfig.supportEmail}.`,
      },
    ],
  },
  cookies: {
    title: 'Cookies policy',
    intro: `This cookies policy explains how ${siteConfig.legalEntity} uses cookies and browser storage to deliver a secure, fast, and localized shopping experience.`,
    sections: [
      {
        heading: 'Essential session cookies',
        body: 'We use strictly necessary cookies to keep your sign-in session secure, protect checkout requests, and remember your selected language, country, and display currency across page visits.',
      },
      {
        heading: 'Functional local storage',
        body: 'Your shopping bag items and manual regional preferences are stored locally in your browser so your cart stays intact between visits without creating unnecessary server profiles.',
      },
      {
        heading: 'Managing cookies',
        body: 'You can clear or block cookies anytime from your browser settings. Please note that disabling essential cookies may affect secure sign-in, saved addresses, or checkout.',
      },
    ],
  },
  shipping: {
    title: 'Shipping and delivery',
    intro: `${siteConfig.legalEntity} dispatches domestic orders across India and international parcels worldwide across 195 sovereign countries with real-time rates computed at checkout.`,
    sections: [
      {
        id: 'worldwide',
        heading: 'Worldwide presence & regional zones',
        body: 'We operate 7 regional shipping zones covering India (IN), Middle East (14 countries), Asia-Pacific & Oceania (46 countries), United Kingdom & Europe (45 countries), North America & Caribbean (23 countries), South America (12 countries), and Africa (54 countries).',
      },
      {
        id: 'countries',
        heading: '195 supported countries & currencies',
        body: 'Use the global selector in our header or footer to browse any of the 195 supported countries, 82 national languages, and 143 official currencies with live FX rates. Exact shipping eligibility, duties, and payment options update dynamically at checkout.',
      },
      {
        heading: 'Dispatch and delivery estimates',
        body: 'Orders are typically packed within 1–2 business days. Estimated transit times are 2–5 business days across India, 5–9 days to Middle East, 6–12 days to Asia-Pacific & Oceania, 7–12 days to UK & Europe, 7–14 days to North America & Caribbean, 9–16 days to Africa, and 10–18 days to South America. Estimates exclude unexpected customs holds.',
      },
      {
        heading: 'Shipping fees, duties, and taxes',
        body: 'Domestic India shipping is free on orders ₹1,999+ (₹99 below). International rates are calculated by parcel weight with free-shipping thresholds shown at checkout. Exports ship Delivered At Place (DAP) — local import duties, customs fees, or VAT may be payable to the carrier upon delivery.',
      },
      {
        heading: 'Tracking and parcel issues',
        body: 'Once dispatched, carrier tracking details are emailed automatically and displayed inside your Account order history. Report missing, damaged, or delayed parcels within 48 hours of delivery with photos of the outer box and contents.',
      },
    ],
  },
  refunds: {
    title: 'Returns, cancellations and refunds',
    intro: 'Because ZEROCAFF is a consumable food product, our return rules prioritize hygiene, food safety, and fair resolution when anything goes wrong.',
    sections: [
      {
        heading: 'Order cancellation',
        body: `Orders may be cancelled prior to dispatch by emailing ${siteConfig.supportEmail} with your order number. Cancelled prepaid orders are refunded in full to the original payment method and reserved inventory is restored.`,
      },
      {
        heading: 'Sealed food products',
        body: 'For health and safety reasons, opened or unsealed pouches and jars cannot be returned unless defective or damaged upon arrival. Unopened items in original sealed condition may be reviewed for return within 7 days of delivery where permitted by local consumer law.',
      },
      {
        heading: 'Damaged, incorrect, or expired items',
        body: `If your parcel arrives damaged, tampered, incomplete, or incorrect, contact ${siteConfig.supportEmail} within 48 hours with your order number and clear photographs so we can arrange a prompt replacement or refund.`,
      },
      {
        heading: 'Refund processing timelines',
        body: 'Approved refunds for Razorpay orders are initiated back to the original payment source within 3–5 business days. Your issuing bank or card network typically posts funds within 5–10 business days depending on payment method and country.',
      },
    ],
  },
};

export default function PolicyPage({ kind }: { kind: keyof typeof policyContent }) {
  const content = policyContent[kind];
  return (
    <main className="policy-page">
      <div className="policy-top">
        <Link href="/" className="brand-lockup policy-brand-lockup" aria-label="ZEROCAFF home">
          <span className="brand-mark">
            <Image src="/images/zerocaff-logo.webp" alt="" width={44} height={44} priority />
          </span>
          <span className="brand-wordmark">
            ZEROCAFF<span>SAY NO TO CAFFEINE</span>
          </span>
        </Link>
        <Link href="/" className="policy-back">
          Back to store ↗
        </Link>
      </div>
      <article className="policy-body">
        <p className="eyebrow">
          <span />
          ZEROCAFF CUSTOMER INFORMATION
        </p>
        <h1>{content.title}</h1>
        <p className="policy-intro">{content.intro}</p>
        {content.sections.map((section) => (
          <section key={section.heading} id={section.id}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
        <p className="policy-date">Effective date: {siteConfig.policyEffectiveDate}</p>
      </article>
      <footer className="policy-footer">
        <span>© {new Date().getFullYear()} {siteConfig.legalEntity}</span>
        <span>
          <Link href="/contact">Contact support</Link> · <Link href="/">Return to ZEROCAFF</Link>
        </span>
      </footer>
    </main>
  );
}
