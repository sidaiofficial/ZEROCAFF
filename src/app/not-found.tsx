import Link from 'next/link';
import { SiteFooter, SiteHeader } from '@/components/site-chrome';

export default function NotFound() {
  return (
    <main className="status-page">
      <SiteHeader />
      <section className="status-page-body">
        <p className="eyebrow">
          <span />
          404 · PAGE NOT FOUND
        </p>
        <h1>
          This page stepped out <em>for a moment.</em>
        </h1>
        <p>The page you are looking for does not exist or may have moved.</p>
        <div className="hero-actions">
          <Link href="/" className="button button-dark">
            Return home
          </Link>
          <Link href="/#shop" className="text-link text-link-dark">
            Explore collection
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
