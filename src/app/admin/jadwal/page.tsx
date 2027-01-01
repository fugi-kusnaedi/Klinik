import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";

import { DeleteConfirm } from "@/components/admin/delete-confirm";
import { EmptyState } from "@/components/admin/empty-state";
import {
  ResponsiveTable,
  type AdminTableColumn,
} from "@/components/admin/responsive-table";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { getAdminNotice } from "@/lib/admin-notice";
import { prisma } from "@/lib/prisma";
import { getDayLabel } from "@/lib/schedule";
import { deleteScheduleAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Kelola Jadwal — Admin Klinik",
};

type ScheduleRow = {
  id: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  quota: number;
  doctor: {
    name: string;
    specialization: string;
    polyclinic: { name: string };
  };
};

const columns: AdminTableColumn<ScheduleRow>[] = [
  {
    key: "day",
    label: "Hari",
    render: (row) => <span className="font-bold">{getDayLabel(row.dayOfWeek)}</span>,
  },
  {
    key: "time",
    label: "Jam",
    render: (row) => (
      <span className="font-mono font-bold">
        {row.startTime}–{row.endTime}
      </span>
    ),
  },
  {
    key: "doctor",
    label: "Dokter",
    render: (row) => (
      <div>
        <p className="font-bold">{row.doctor.name}</p>
        <p className="text-muted-foreground">{row.doctor.specialization}</p>
      </div>
    ),
  },
  {
    key: "polyclinic",
    label: "Poli",
    render: (row) => row.doctor.polyclinic.name,
  },
  {
    key: "quota",
    label: "Kuota",
    render: (row) => <span className="font-mono font-bold">{row.quota} pasien</span>,
  },
];

export default async function AdminSchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string | string[] }>;
}) {
  const [params, schedules] = await Promise.all([
    searchParams,
    prisma.doctorSchedule.findMany({
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
      include: {
        doctor: {
          select: {
            name: true,
            specialization: true,
            polyclinic: { select: { name: true } },
          },
        },
      },
    }),
  ]);

  const notice = getAdminNotice(params.pesan);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="flex flex-col gap-4 border-b-2 border-foreground pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
            Kelola Jadwal
          </h1>
          <p className="mt-2 max-w-2xl text-base text-muted-foreground">
            Jadwal praktik dokter. Jadwal satu dokter tidak boleh bentrok dan jadwal yang masih
            memiliki janji temu tidak dapat dihapus.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/jadwal/baru">
            <Plus aria-hidden="true" />
            Tambah Jadwal
          </Link>
        </Button>
      </header>

      {notice ? (
        <div className="mt-5">
          <FormAlert tone="success">{notice}</FormAlert>
        </div>
      ) : null}

      <div className="mt-6">
        {schedules.length === 0 ? (
          <EmptyState
            title="Belum ada jadwal"
            description="Tambahkan jadwal praktik agar pasien dapat melihat dan mendaftar janji temu."
            action={
              <Button asChild>
                <Link href="/admin/jadwal/baru">
                  <Plus aria-hidden="true" />
                  Tambah Jadwal
                </Link>
              </Button>
            }
          />
        ) : (
          <ResponsiveTable
            caption="Daftar jadwal praktik dokter"
            columns={columns}
            rows={schedules}
            getRowKey={(row) => row.id}
            actions={(row) => (
              <>
                <Button asChild variant="outline" className="px-3">
                  <Link
                    href={`/admin/jadwal/${row.id}/ubah`}
                    aria-label={`Ubah jadwal ${row.doctor.name} ${getDayLabel(row.dayOfWeek)}`}
                  >
                    <Pencil aria-hidden="true" />
                    Ubah
                  </Link>
                </Button>
                <DeleteConfirm
                  id={row.id}
                  itemName={`Jadwal ${getDayLabel(row.dayOfWeek)} ${row.startTime}–${row.endTime} — ${row.doctor.name}`}
                  description="akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
                  action={deleteScheduleAction}
                />
              </>
            )}
          />
        )}
      </div>
    </main>
  );
}
