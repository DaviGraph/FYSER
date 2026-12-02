import Link from 'next/link';

export default function ProductNotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="card-fyser p-8 sm:p-12">
        <span className="inline-block rounded-full bg-tint-warm px-3 py-1 text-xs font-medium text-ink">
          404 · Not found
        </span>
        <h1 className="mt-4 font-heading text-3xl font-bold text-ink">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-fyser-muted">
          This listing does not exist, was archived, or is no longer available.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn-pill btn-primary text-sm">
            Browse the shop
          </Link>
          <Link href="/" className="btn-pill btn-secondary text-sm">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
