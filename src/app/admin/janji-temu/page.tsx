import type { Metadata } from "next";
import Link from "next/link";
import type { AppointmentStatus } from "@prisma/client";
import { Pencil } from "lucide-react";

import { StatusBadge } from "@/components/appointments/status-badge";
import { EmptyState } from "@/components/admin/empty-state";
import {
  ResponsiveTable,
  type AdminTableColumn,
} from "@/components/admin/responsive-table";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { getAdminNotice } from "@/lib/admin-notice";
import { formatQueueNumber } from "@/lib/appointment-status";
import { dateFromPrismaDate, formatDateCompact } from "@/lib/datetime";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Kelola Janji Temu — Admin Klinik",
};

type AppointmentRow = {
  id: number;
  queueNumber: number;
  appointmentDate: Date;
  status: AppointmentStatus;
  patient: { name: string; email: string };
  doctor: {
    name: string;
    specialization: string;
    polyclinic: { name: string };
  };
  schedule: { startTime: string; endTime: string };
};

const columns: AdminTableColumn<AppointmentRow>[] = [
  {
    key: "schedule",
    label: "Jadwal",
    render: (row) => (
      <div>
        <p className="font-mono font-bold">{formatDateCompact(dateFromPrismaDate(row.appointmentDate))}</p>
        <p className="font-mono">
          {row.schedule.startTime}–{row.schedule.endTime} WIB
        </p>
      </div>
    ),
  },
  {
    key: "patient",
    label: "Pasien",
    render: (row) => (
      <div>
        <p className="font-bold">{row.patient.name}</p>
        <p className="break-all text-muted-foreground">{row.patient.email}</p>
      </div>
    ),
  },
  {
    key: "doctor",
    label: "Dokter / Poli",
    render: (row) => (
      <div>
        <p className="font-bold">{row.doctor.name}</p>
        <p>{row.doctor.polyclinic.name}</p>
        <p className="text-muted-foreground">{row.doctor.specialization}</p>
      </div>
    ),
  },
  {
    key: "queue",
    label: "Antrean",
    render: (row) => (
      <span className="font-mono text-2xl font-bold leading-none">
        {formatQueueNumber(row.queueNumber)}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <StatusBadge status={row.status} />,
  },
];

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string | string[] }>;
}) {
  const [params, appointments] = await Promise.all([
    searchParams,
    prisma.appointment.findMany({
      orderBy: [{ appointmentDate: "desc" }, { queueNumber: "desc" }],
      include: {
        patient: { select: { name: true, email: true } },
        doctor: {
          select: {
            name: true,
            specialization: true,
            polyclinic: { select: { name: true } },
          },
        },
        schedule: { select: { startTime: true, endTime: true } },
      },
    }),
  ]);

  const notice = getAdminNotice(params.pesan);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-foreground pb-5">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
            Kelola Janji Temu
          </h1>
          <p className="mt-2 max-w-2xl text-base text-muted-foreground">
            Daftar seluruh janji temu pasien. Ubah status menjadi Terdaftar, Selesai Diperiksa,
            atau Batal, lalu isi catatan pemeriksaan.
          </p>
        </div>
        <p className="font-mono text-base font-bold">{appointments.length} janji temu</p>
      </header>

      {notice ? (
        <div className="mt-5">
          <FormAlert tone="success">{notice}</FormAlert>
        </div>
      ) : null}

      <div className="mt-6">
        {appointments.length === 0 ? (
          <EmptyState
            title="Belum ada janji temu"
            description="Janji temu yang dibuat pasien dari papan jadwal akan tampil di sini untuk diperbarui status dan catatannya."
          />
        ) : (
          <ResponsiveTable
            caption="Daftar janji temu pasien"
            columns={columns}
            rows={appointments}
            getRowKey={(row) => row.id}
            actions={(row) => (
              <Button asChild variant="outline" className="px-3">
                <Link
                  href={`/admin/janji-temu/${row.id}/ubah`}
                  aria-label={`Ubah janji temu ${row.patient.name} nomor antrean ${formatQueueNumber(row.queueNumber)}`}
                >
                  <Pencil aria-hidden="true" />
                  Ubah
                </Link>
              </Button>
            )}
          />
        )}
      </div>
    </main>
  );
}
