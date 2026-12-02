import Link from 'next/link';

export default function StoreNotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="card-fyser p-8 sm:p-10">
        <h1 className="font-heading text-2xl font-bold text-ink">
          Store not found
        </h1>
        <p className="mt-2 text-sm text-fyser-muted">
          This storefront does not exist or is no longer active.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/shop" className="btn-pill btn-primary text-sm">
            Browse marketplace
          </Link>
          <Link href="/" className="btn-pill btn-secondary text-sm">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
