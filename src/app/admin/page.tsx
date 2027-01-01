export default function AdminDashboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="border-b-2 border-foreground pb-5">
        <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
          Dashboard Admin
        </h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground">
          Halaman ini akan menampilkan antrean janji temu hari ini.
        </p>
      </header>

      <section
        aria-label="Status modul"
        className="mt-6 border-2 border-foreground bg-card p-5 text-base"
      >
        <p className="font-bold">Modul admin sedang disiapkan.</p>
        <p className="mt-1 text-muted-foreground">
          Kelola poli, dokter, jadwal, dan janji temu dilengkapi pada tahap berikutnya.
        </p>
      </section>
    </main>
  );
}
