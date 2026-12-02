export default function WishlistLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 animate-pulse">
      <div className="mb-8 space-y-2">
        <div className="h-9 w-48 rounded-xl bg-fyser-border" />
        <div className="h-4 w-28 rounded-xl bg-fyser-border" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card-fyser h-72 bg-white" />
        ))}
      </div>
    </main>
  );
}
