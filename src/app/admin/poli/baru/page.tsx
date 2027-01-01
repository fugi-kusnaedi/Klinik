import type { Metadata } from "next";

import { AdminFormPage } from "@/components/admin/admin-form-page";
import { PolyclinicForm } from "@/components/admin/polyclinic-form";
import { createPolyclinicAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Tambah Poli — Admin Klinik",
};

export default function NewPolyclinicPage() {
  return (
    <AdminFormPage
      title="Tambah Poli"
      description="Isi nama dan deskripsi poliklinik baru."
      backHref="/admin/poli"
      backLabel="Kembali ke daftar poli"
    >
      <PolyclinicForm
        action={createPolyclinicAction}
        submitLabel="Simpan Poli"
        cancelHref="/admin/poli"
      />
    </AdminFormPage>
  );
}
