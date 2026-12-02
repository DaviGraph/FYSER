export default function ShopLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <div className="h-9 w-48 rounded-xl bg-tint-warm animate-pulse" />
        <div className="mt-2 h-4 w-32 rounded-lg bg-tint-warm animate-pulse" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3 card-fyser p-5 space-y-4">
          <div className="h-10 rounded-xl bg-tint-warm animate-pulse" />
          <div className="h-10 rounded-xl bg-tint-warm animate-pulse" />
          <div className="h-24 rounded-xl bg-tint-warm animate-pulse" />
          <div className="h-10 rounded-xl bg-tint-warm animate-pulse" />
        </div>

        <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="card-fyser overflow-hidden">
              <div className="aspect-[4/3] bg-tint-warm animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-3/4 rounded bg-tint-warm animate-pulse" />
                <div className="h-6 w-1/3 rounded bg-tint-warm animate-pulse" />
                <div className="h-4 w-full rounded bg-tint-warm animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
