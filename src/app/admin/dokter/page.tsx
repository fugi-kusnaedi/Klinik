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
import { deleteDoctorAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Kelola Dokter — Admin Klinik",
};

type DoctorRow = {
  id: number;
  name: string;
  specialization: string;
  polyclinic: { name: string };
  _count: { schedules: number };
};

const columns: AdminTableColumn<DoctorRow>[] = [
  {
    key: "name",
    label: "Nama dokter",
    render: (row) => <span className="font-bold">{row.name}</span>,
  },
  {
    key: "specialization",
    label: "Spesialisasi",
    render: (row) => row.specialization,
  },
  {
    key: "polyclinic",
    label: "Poli",
    render: (row) => row.polyclinic.name,
  },
  {
    key: "schedules",
    label: "Jadwal praktik",
    render: (row) => <span className="font-mono font-bold">{row._count.schedules} jadwal</span>,
  },
];

export default async function AdminDoctorPage({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string | string[] }>;
}) {
  const [params, doctors] = await Promise.all([
    searchParams,
    prisma.doctor.findMany({
      orderBy: { name: "asc" },
      include: {
        polyclinic: { select: { name: true } },
        _count: { select: { schedules: true } },
      },
    }),
  ]);

  const notice = getAdminNotice(params.pesan);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="flex flex-col gap-4 border-b-2 border-foreground pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
            Kelola Dokter
          </h1>
          <p className="mt-2 max-w-2xl text-base text-muted-foreground">
            Daftar dokter dan polinya. Dokter yang masih memiliki jadwal atau janji temu tidak
            dapat dihapus.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/dokter/baru">
            <Plus aria-hidden="true" />
            Tambah Dokter
          </Link>
        </Button>
      </header>

      {notice ? (
        <div className="mt-5">
          <FormAlert tone="success">{notice}</FormAlert>
        </div>
      ) : null}

      <div className="mt-6">
        {doctors.length === 0 ? (
          <EmptyState
            title="Belum ada dokter"
            description="Tambahkan dokter dan tentukan polinya agar jadwal praktik dapat dibuat."
            action={
              <Button asChild>
                <Link href="/admin/dokter/baru">
                  <Plus aria-hidden="true" />
                  Tambah Dokter
                </Link>
              </Button>
            }
          />
        ) : (
          <ResponsiveTable
            caption="Daftar dokter"
            columns={columns}
            rows={doctors}
            getRowKey={(row) => row.id}
            actions={(row) => (
              <>
                <Button asChild variant="outline" className="px-3">
                  <Link
                    href={`/admin/dokter/${row.id}/ubah`}
                    aria-label={`Ubah dokter ${row.name}`}
                  >
                    <Pencil aria-hidden="true" />
                    Ubah
                  </Link>
                </Button>
                <DeleteConfirm
                  id={row.id}
                  itemName={row.name}
                  description="akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
                  action={deleteDoctorAction}
                />
              </>
            )}
          />
        )}
      </div>
    </main>
  );
}
