export default function StoreLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 animate-pulse">
      <div className="card-fyser p-8 space-y-4">
        <div className="h-5 w-32 rounded-full bg-fyser-border" />
        <div className="h-9 w-64 rounded-xl bg-fyser-border" />
        <div className="h-4 w-48 rounded-xl bg-fyser-border" />
      </div>
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card-fyser h-72 bg-white" />
        ))}
      </div>
    </main>
  );
}
