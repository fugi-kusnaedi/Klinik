import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminFormPage } from "@/components/admin/admin-form-page";
import { PolyclinicForm } from "@/components/admin/polyclinic-form";
import { prisma } from "@/lib/prisma";
import { updatePolyclinicAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Ubah Poli — Admin Klinik",
};

export default async function EditPolyclinicPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    notFound();
  }

  const polyclinic = await prisma.polyclinic.findUnique({ where: { id } });
  if (!polyclinic) {
    notFound();
  }

  return (
    <AdminFormPage
      title="Ubah Poli"
      description={`Perbarui data poli ${polyclinic.name}.`}
      backHref="/admin/poli"
      backLabel="Kembali ke daftar poli"
    >
      <PolyclinicForm
        action={updatePolyclinicAction}
        id={polyclinic.id}
        initialValues={{
          name: polyclinic.name,
          description: polyclinic.description ?? "",
        }}
        submitLabel="Simpan Perubahan"
        cancelHref="/admin/poli"
      />
    </AdminFormPage>
  );
}
