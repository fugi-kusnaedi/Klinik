import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { auth } from "@/auth";
import { AppHeader } from "@/components/app-header";
import { PatientNav } from "@/components/patient/patient-nav";


export default async function PatientLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "PASIEN") {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        userName={session.user.name ?? "Pasien"}
        roleLabel="Pasien"
        homeHref="/janji-temu"
      />
      <PatientNav />
      <div className="flex-1">{children}</div>
    </div>
  );
}
