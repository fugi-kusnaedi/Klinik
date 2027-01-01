import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { auth } from "@/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { AppHeader } from "@/components/app-header";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/janji-temu");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        userName={session.user.name ?? "Admin"}
        roleLabel="Admin Klinik"
        homeHref="/admin"
      />
      <AdminNav />
      <div className="flex-1">{children}</div>
    </div>
  );
}
