export default function PatientMyAppointmentsLoading() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-8" aria-busy="true">
      <p className="font-display text-2xl font-bold uppercase" role="status">
        Memuat antrean…
      </p>
      <div className="mt-6 space-y-3" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-48 border-2 border-foreground bg-card" />
        ))}
      </div>
    </main>
  );
}