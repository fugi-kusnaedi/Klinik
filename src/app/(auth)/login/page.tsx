import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { FormAlert } from "@/components/auth/form-alert";

export const metadata: Metadata = {
  title: "Masuk — Klinik",
};

type LoginPageProps = {
  searchParams: Promise<{
    daftar?: string;
    keluar?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <AuthShell
      title="Masuk"
      description="Gunakan email dan password akun Anda untuk melanjutkan."
    >
      <div className="space-y-6">
        {params.daftar === "1" ? (
          <FormAlert tone="success">
            Pendaftaran berhasil. Silakan masuk dengan akun baru Anda.
          </FormAlert>
        ) : null}
        {params.keluar === "1" ? (
          <FormAlert tone="success">Anda telah keluar dari akun.</FormAlert>
        ) : null}
        <LoginForm />
      </div>
    </AuthShell>
  );
}
