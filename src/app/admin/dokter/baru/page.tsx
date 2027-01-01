import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { AdminFormPage } from "@/components/admin/admin-form-page";
import { DoctorForm } from "@/components/admin/doctor-form";
import { EmptyState } from "@/components/admin/empty-state";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { createDoctorAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Tambah Dokter — Admin Klinik",
};

export default async function NewDoctorPage() {
  const polyclinics = await prisma.polyclinic.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <AdminFormPage
      title="Tambah Dokter"
      description="Isi identitas dokter dan pilih polinya."
      backHref="/admin/dokter"
      backLabel="Kembali ke daftar dokter"
    >
      {polyclinics.length === 0 ? (
        <EmptyState
          title="Belum ada poli"
          description="Dokter harus terdaftar di satu poli. Tambahkan poli terlebih dahulu."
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
        <DoctorForm
          action={createDoctorAction}
          polyclinics={polyclinics}
          submitLabel="Simpan Dokter"
          cancelHref="/admin/dokter"
        />
      )}
    </AdminFormPage>
  );
}
