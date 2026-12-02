'use client';

import Link from 'next/link';

export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <div className="card-fyser p-8 sm:p-10">
        <h1 className="font-heading text-2xl font-bold text-ink">
          Unable to load marketplace listings
        </h1>
        <p className="mt-2 text-sm text-fyser-muted">
          {error.message || 'Something went wrong while fetching products.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="btn-pill btn-primary text-sm"
          >
            Try again
          </button>
          <Link href="/" className="btn-pill btn-secondary text-sm">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
