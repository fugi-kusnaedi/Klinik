import Link from "next/link";

import { AdminQueueActions } from "@/components/admin/admin-queue-actions";
import { StatusBadge } from "@/components/appointments/status-badge";
import { dateToPrismaDate, formatDateLong, getJakartaNow } from "@/lib/datetime";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const today = getJakartaNow();
  const todayDate = dateToPrismaDate(today.date);

  const appointments = await prisma.appointment.findMany({
    where: {
      appointmentDate: todayDate,
    },
    include: {
      patient: {
        select: {
          name: true,
        },
      },
      doctor: {
        select: {
          name: true,
          polyclinic: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: [{ queueNumber: "asc" }, { id: "asc" }],
  });

  const activeAppointments = appointments.filter((item) => item.status === "TERDAFTAR");
  const finishedAppointments = appointments.filter(
    (item) => item.status === "SELESAI_DIPERIKSA" || item.status === "BATAL",
  );

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="border-b-2 border-foreground pb-4">
        <h1 className="font-display text-4xl font-bold uppercase text-board sm:text-5xl">
          Dashboard Admin
        </h1>
      </header>

      <section aria-labelledby="antrean-hari-ini" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-foreground pb-3">
          <h2 id="antrean-hari-ini" className="font-display text-2xl font-bold uppercase">
            Antrean Hari Ini
          </h2>
          <p className="text-base font-bold">{formatDateLong(today.date)}</p>
        </div>

        {activeAppointments.length === 0 ? (
          <div className="mt-4 border-2 border-foreground bg-card p-6">
            <p className="text-base font-bold">Belum ada antrean aktif untuk hari ini.</p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeAppointments.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between border-2 border-foreground bg-card"
              >
                <div className="flex items-center justify-between gap-3 border-b-2 border-foreground bg-background px-4 py-3">
                  <span className="font-mono text-2xl font-bold">
                    #{String(item.queueNumber).padStart(3, "0")}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.status === "TERDAFTAR" && item.calledAt ? (
                      <span className="border-2 border-[#0F2747] bg-[#E5F0FA] px-2.5 py-1 text-base font-bold text-[#0F2747]">
                        Sedang Dipanggil
                      </span>
                    ) : null}
                    <StatusBadge status={item.status} />
                  </div>
                </div>

                <div className="space-y-2 p-4">
                  <div>
                    <p className="text-base text-muted-foreground">Pasien</p>
                    <p className="text-lg font-bold">{item.patient.name}</p>
                  </div>
                  <div>
                    <p className="text-base text-muted-foreground">Dokter</p>
                    <p className="text-base font-bold">
                      {item.doctor.name} ({item.doctor.polyclinic.name})
                    </p>
                  </div>
                </div>

                <div className="space-y-3 border-t-2 border-foreground p-4">
                  <AdminQueueActions
                    appointmentId={item.id}
                    status={item.status}
                    isCalled={item.calledAt !== null}
                  />
                  <Link
                    href={`/admin/janji-temu/${item.id}/ubah`}
                    className="inline-flex min-h-12 w-full items-center justify-center border-2 border-foreground bg-background px-4 text-base font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Ubah Status
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {finishedAppointments.length > 0 ? (
        <details className="mt-8 border-2 border-foreground bg-card">
          <summary className="cursor-pointer list-none px-5 py-4 font-display text-2xl font-bold uppercase hover:bg-muted">
            Selesai hari ini ({finishedAppointments.length})
          </summary>
          <ul className="grid gap-4 border-t-2 border-foreground p-4 sm:grid-cols-2 lg:grid-cols-3">
            {finishedAppointments.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between border-2 border-foreground bg-background"
              >
                <div className="flex items-center justify-between gap-3 border-b-2 border-foreground bg-card px-4 py-3">
                  <span className="font-mono text-2xl font-bold">
                    #{String(item.queueNumber).padStart(3, "0")}
                  </span>
                  <StatusBadge status={item.status} />
                </div>

                <div className="space-y-2 p-4">
                  <div>
                    <p className="text-base text-muted-foreground">Pasien</p>
                    <p className="text-lg font-bold">{item.patient.name}</p>
                  </div>
                  <div>
                    <p className="text-base text-muted-foreground">Dokter</p>
                    <p className="text-base font-bold">
                      {item.doctor.name} ({item.doctor.polyclinic.name})
                    </p>
                  </div>
                </div>

                <div className="border-t-2 border-foreground p-4">
                  <Link
                    href={`/admin/janji-temu/${item.id}/ubah`}
                    className="inline-flex min-h-12 w-full items-center justify-center border-2 border-foreground bg-card px-4 text-base font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Ubah Status
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </main>
  );
}
