import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [polyclinicCount, doctorCount, scheduleCount, appointmentCount] =
    await Promise.all([
      prisma.polyclinic.count(),
      prisma.doctor.count(),
      prisma.doctorSchedule.count(),
      prisma.appointment.count(),
    ]);

  const rows = [
    {
      href: "/admin/poli",
      title: "Poliklinik",
      description: "Kelola data poli dan deskripsinya.",
      count: `${polyclinicCount} poli`,
    },
    {
      href: "/admin/dokter",
      title: "Dokter",
      description: "Kelola data dokter dan polinya.",
      count: `${doctorCount} dokter`,
    },
    {
      href: "/admin/jadwal",
      title: "Jadwal Praktik",
      description: "Kelola hari, jam praktik, dan kuota.",
      count: `${scheduleCount} jadwal`,
    },
    {
      href: "/admin/janji-temu",
      title: "Janji Temu",
      description: "Perbarui status dan catatan pemeriksaan pasien.",
      count: `${appointmentCount} janji`,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="border-b-2 border-foreground pb-5">
        <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
          Dashboard Admin
        </h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground">
          Ringkasan data klinik dan akses cepat ke pengelolaan.
        </p>
      </header>

      <nav aria-label="Menu pengelolaan" className="mt-6 border-2 border-foreground">
        <ul className="divide-y-2 divide-foreground">
          {rows.map((row) => (
            <li key={row.href}>
              <Link
                href={row.href}
                className="flex min-h-16 flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors duration-150 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <span>
                  <span className="block font-display text-2xl font-bold uppercase leading-none">
                    {row.title}
                  </span>
                  <span className="mt-1 block text-base text-muted-foreground">
                    {row.description}
                  </span>
                </span>
                <span className="flex items-center gap-4">
                  <span className="font-mono text-base font-bold">{row.count}</span>
                  <ChevronRight aria-hidden="true" className="size-6" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
