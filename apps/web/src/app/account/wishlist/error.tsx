'use client';

import Link from 'next/link';

export default function WishlistError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="card-fyser p-8">
        <h1 className="font-heading text-xl font-bold text-ink">
          Could not load your wishlist
        </h1>
        <p className="mt-2 text-sm text-fyser-muted">
          Something went wrong while fetching your saved items.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset} className="btn-pill btn-primary text-sm">
            Try again
          </button>
          <Link href="/shop" className="btn-pill btn-secondary text-sm">
            Back to shop
          </Link>
        </div>
      </div>
    </main>
  );
}
