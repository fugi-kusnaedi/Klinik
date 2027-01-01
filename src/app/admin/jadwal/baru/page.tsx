import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { AdminFormPage } from "@/components/admin/admin-form-page";
import { EmptyState } from "@/components/admin/empty-state";
import { ScheduleForm } from "@/components/admin/schedule-form";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { createScheduleAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Tambah Jadwal — Admin Klinik",
};

export default async function NewSchedulePage() {
  const doctors = await prisma.doctor.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      polyclinic: { select: { name: true } },
    },
  });

  const doctorOptions = doctors.map((doctor) => ({
    id: doctor.id,
    name: doctor.name,
    polyclinicName: doctor.polyclinic.name,
  }));

  return (
    <AdminFormPage
      title="Tambah Jadwal"
      description="Tentukan dokter, hari, jam praktik, dan kuota pasien."
      backHref="/admin/jadwal"
      backLabel="Kembali ke daftar jadwal"
    >
      {doctors.length === 0 ? (
        <EmptyState
          title="Belum ada dokter"
          description="Jadwal praktik harus terhubung ke dokter. Tambahkan dokter terlebih dahulu."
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
        <ScheduleForm
          action={createScheduleAction}
          doctors={doctorOptions}
          submitLabel="Simpan Jadwal"
          cancelHref="/admin/jadwal"
        />
      )}
    </AdminFormPage>
  );
}
