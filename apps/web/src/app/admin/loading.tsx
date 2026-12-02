export default function AdminLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 animate-pulse space-y-6">
      <div className="h-10 w-64 rounded-xl bg-fyser-border" />
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-10 w-24 rounded-full bg-fyser-border" />
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card-fyser h-28 bg-white" />
        ))}
      </div>
    </main>
  );
}
