export default function PatientAppointmentsPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="border-b-2 border-foreground pb-5">
        <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
          Janji Temu Saya
        </h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground">
          Halaman ini akan menampilkan karcis antrean dan riwayat janji temu Anda.
        </p>
      </header>

      <section
        aria-label="Status modul"
        className="mt-6 border-2 border-foreground bg-card p-5 text-base"
      >
        <p className="font-bold">Modul janji temu sedang disiapkan.</p>
        <p className="mt-1 text-muted-foreground">
          Daftar dokter, form janji temu, dan karcis antrean dilengkapi pada tahap berikutnya.
        </p>
      </section>
    </main>
  );
}
