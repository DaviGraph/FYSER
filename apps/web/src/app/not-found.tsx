import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="card-fyser p-8 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          404
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-bold text-ink">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-fyser-muted">
          The page you are looking for may have moved or no longer exists.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-pill btn-primary text-sm">
            Back to home
          </Link>
          <Link href="/shop" className="btn-pill btn-secondary text-sm">
            Browse shop
          </Link>
        </div>
      </div>
    </main>
  );
}
