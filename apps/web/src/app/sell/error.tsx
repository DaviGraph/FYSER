'use client';

import Link from 'next/link';

export default function SellDashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="card-fyser p-8">
        <h1 className="font-heading text-xl font-bold text-ink">
          Could not load seller dashboard
        </h1>
        <p className="mt-2 text-sm text-fyser-muted">
          Something went wrong while loading your store listings.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset} className="btn-pill btn-primary text-sm">
            Try again
          </button>
          <Link href="/" className="btn-pill btn-secondary text-sm">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
