'use client';

import Link from 'next/link';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="status-page">
      <section className="status-page-body">
        <p className="eyebrow">
          <span />
          SOMETHING WENT WRONG
        </p>
        <h1>
          Let&apos;s try that <em>again.</em>
        </h1>
        <p>An unexpected error interrupted this page. Your bag and account remain safe.</p>
        <div className="hero-actions">
          <button type="button" className="button button-dark" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="text-link text-link-dark">
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
