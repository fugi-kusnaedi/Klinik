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
import { deletePolyclinicAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Kelola Poli — Admin Klinik",
};

type PolyclinicRow = {
  id: number;
  name: string;
  description: string | null;
  _count: { doctors: number };
};

const columns: AdminTableColumn<PolyclinicRow>[] = [
  {
    key: "name",
    label: "Nama poli",
    render: (row) => <span className="font-bold">{row.name}</span>,
  },
  {
    key: "description",
    label: "Deskripsi",
    render: (row) => (
      <span className="text-muted-foreground">{row.description || "Belum ada deskripsi."}</span>
    ),
  },
  {
    key: "doctors",
    label: "Jumlah dokter",
    render: (row) => <span className="font-mono font-bold">{row._count.doctors} dokter</span>,
  },
];

export default async function AdminPolyclinicPage({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string | string[] }>;
}) {
  const [params, polyclinics] = await Promise.all([
    searchParams,
    prisma.polyclinic.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { doctors: true } } },
    }),
  ]);

  const notice = getAdminNotice(params.pesan);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="flex flex-col gap-4 border-b-2 border-foreground pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">Kelola Poli</h1>
          <p className="mt-2 max-w-2xl text-base text-muted-foreground">
            Daftar poliklinik. Poli yang masih digunakan dokter tidak dapat dihapus.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/poli/baru">
            <Plus aria-hidden="true" />
            Tambah Poli
          </Link>
        </Button>
      </header>

      {notice ? (
        <div className="mt-5">
          <FormAlert tone="success">{notice}</FormAlert>
        </div>
      ) : null}

      <div className="mt-6">
        {polyclinics.length === 0 ? (
          <EmptyState
            title="Belum ada poli"
            description="Tambahkan poli pertama agar dokter dan jadwal praktik dapat dibuat."
            action={
              <Button asChild>
                <Link href="/admin/poli/baru">
                  <Plus aria-hidden="true" />
                  Tambah Poli
                </Link>
              </Button>
            }
          />
        ) : (
          <ResponsiveTable
            caption="Daftar poliklinik"
            columns={columns}
            rows={polyclinics}
            getRowKey={(row) => row.id}
            actions={(row) => (
              <>
                <Button asChild variant="outline" className="px-3">
                  <Link
                    href={`/admin/poli/${row.id}/ubah`}
                    aria-label={`Ubah poli ${row.name}`}
                  >
                    <Pencil aria-hidden="true" />
                    Ubah
                  </Link>
                </Button>
                <DeleteConfirm
                  id={row.id}
                  itemName={row.name}
                  description="akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
                  action={deletePolyclinicAction}
                />
              </>
            )}
          />
        )}
      </div>
    </main>
  );
}
