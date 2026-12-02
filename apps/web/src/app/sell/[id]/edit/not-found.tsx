import Link from 'next/link';

export default function EditProductNotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="card-fyser p-8 sm:p-10">
        <h1 className="font-heading text-2xl font-bold text-ink">
          Listing not found
        </h1>
        <p className="mt-2 text-sm text-fyser-muted">
          This listing does not exist or belongs to another store.
        </p>
        <div className="mt-6">
          <Link href="/sell" className="btn-pill btn-primary text-sm">
            Back to seller dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
