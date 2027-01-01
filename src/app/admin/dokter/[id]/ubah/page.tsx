import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminFormPage } from "@/components/admin/admin-form-page";
import { DoctorForm } from "@/components/admin/doctor-form";
import { prisma } from "@/lib/prisma";
import { updateDoctorAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Ubah Dokter — Admin Klinik",
};

export default async function EditDoctorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    notFound();
  }

  const [doctor, polyclinics] = await Promise.all([
    prisma.doctor.findUnique({ where: { id } }),
    prisma.polyclinic.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!doctor) {
    notFound();
  }

  return (
    <AdminFormPage
      title="Ubah Dokter"
      description={`Perbarui data ${doctor.name}.`}
      backHref="/admin/dokter"
      backLabel="Kembali ke daftar dokter"
    >
      <DoctorForm
        action={updateDoctorAction}
        id={doctor.id}
        polyclinics={polyclinics}
        initialValues={{
          name: doctor.name,
          specialization: doctor.specialization,
          polyclinicId: doctor.polyclinicId,
        }}
        submitLabel="Simpan Perubahan"
        cancelHref="/admin/dokter"
      />
    </AdminFormPage>
  );
}
