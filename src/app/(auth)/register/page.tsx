import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar Pasien — Klinik",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Daftar Pasien"
      description="Buat akun untuk mendaftar janji temu dokter."
    >
      <RegisterForm />
    </AuthShell>
  );
}
