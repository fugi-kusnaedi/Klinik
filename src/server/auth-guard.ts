import { redirect } from "next/navigation";

import { auth } from "@/auth";

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/janji-temu");
  }

  return session.user;
}

export async function requirePatient() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "PASIEN") {
    redirect("/admin");
  }

  const patientId = Number(session.user.id);
  if (!Number.isSafeInteger(patientId) || patientId <= 0) {
    redirect("/login");
  }

  return patientId;
}
