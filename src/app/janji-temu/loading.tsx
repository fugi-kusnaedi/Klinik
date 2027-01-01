export default function PatientAppointmentsLoading() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8" aria-busy="true">
      <p className="font-display text-2xl font-bold uppercase" role="status">
        Memuat jadwal…
      </p>
      <div className="mt-6 space-y-3" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((item) => (
          <div key={item} className="h-20 border-2 border-foreground bg-card" />
        ))}
      </div>
    </main>
  );
}
