import BusinessEnquiryForm from '@/components/zc/business-enquiry-form';
import { CartDrawer, SiteFooter, SiteHeader } from '@/components/site-chrome';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Subscriptions',
  description: 'Request recurring ZEROCAFF caffeine-free coffee deliveries every 2, 4, or 6 weeks with flexible cadence.',
  path: '/subscriptions',
});

export default function SubscriptionsPage() {
  return (
    <main className="zc-page-main">
      <SiteHeader />
      <section className="zc-page-hero section-pad-tight">
        <p className="eyebrow"><span />RECURRING RITUAL</p>
        <h1>ZEROCAFF <em>subscriptions.</em></h1>
        <p className="zc-page-intro">
          Never run low on your caffeine-free ritual. Reserve a recurring delivery schedule and our team will confirm pricing, shipping, and start dates directly — no automated card charges are taken until you approve.
        </p>
      </section>
      <section className="section-pad-tight">
        <div className="two-col-panels">
          <div className="zc-editorial-grid" style={{ gridTemplateColumns: '1fr' }}>
            <article className="zc-editorial-card">
              <span className="zc-editorial-num">01</span>
              <h3>Choose your format</h3>
              <p>Select our 250 g resealable pouch, 100 g everyday jar, or the Pouch + Jar duo.</p>
            </article>
            <article className="zc-editorial-card">
              <span className="zc-editorial-num">02</span>
              <h3>Pick your cadence</h3>
              <p>Deliver every 2 weeks, monthly, or every 6 weeks across India or eligible international shipping zones.</p>
            </article>
            <article className="zc-editorial-card">
              <span className="zc-editorial-num">03</span>
              <h3>Pause or adjust anytime</h3>
              <p>No lock-ins. Simply reply to your confirmation email or manage requests through your account.</p>
            </article>
          </div>
          <BusinessEnquiryForm
            enquiryType="subscription"
            hideCompany
            heading="Reserve a subscription schedule"
            subheading="Our concierge team confirms every schedule manually before dispatch."
            submitLabel="Request Subscription"
          />
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
