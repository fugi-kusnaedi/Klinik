export default function AdminLoading() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8" aria-busy="true" aria-live="polite">
      <p className="font-display text-2xl font-bold uppercase">Memuat data...</p>
      <div className="mt-6 space-y-3" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-16 border-2 border-foreground bg-card" />
        ))}
      </div>
    </main>
  );
}
