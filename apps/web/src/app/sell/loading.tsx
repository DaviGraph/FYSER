export default function SellDashboardLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 animate-pulse space-y-6">
      <div className="card-fyser p-8 h-36 bg-white" />
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card-fyser p-5 h-28 bg-white" />
        ))}
      </div>
    </main>
  );
}
