"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { dateFromPrismaDate, getJakartaNow } from "@/lib/datetime";
import { prisma } from "@/lib/prisma";
import type { AdminFormState } from "@/lib/validations/admin";
import { appointmentUpdateSchema } from "@/lib/validations/appointment";
import { getFieldErrors } from "@/lib/validations/utils";
import { requireAdmin } from "@/server/auth-guard";
import { updateAppointmentByAdmin } from "@/server/services/appointments";

function parseId(value: FormDataEntryValue | null) {
  const id = Number(String(value ?? ""));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function updateAppointmentAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  if (!id) {
    return { error: "Data janji temu tidak valid." };
  }

  const parsed = appointmentUpdateSchema.safeParse({
    status: String(formData.get("status") ?? ""),
    diagnosis: String(formData.get("diagnosis") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  if (parsed.data.status === "SELESAI_DIPERIKSA") {
    const existing = await prisma.appointment.findUnique({
      where: { id },
      select: { appointmentDate: true },
    });
    if (existing && dateFromPrismaDate(existing.appointmentDate) > getJakartaNow().date) {
      return {
        error: "Janji temu yang tanggalnya belum tiba tidak dapat diubah menjadi Selesai Diperiksa.",
      };
    }
  }

  const result = await updateAppointmentByAdmin(
    id,
    parsed.data.status,
    parsed.data.diagnosis || null,
  );

  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/janji-temu");
  revalidatePath("/admin/jadwal");
  revalidatePath("/janji-temu");
  redirect("/admin/janji-temu?pesan=diperbarui");
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Akses ditolak.");
  }
  return session;
}

export async function callAppointmentAction(appointmentId: number) {
  await requireAdmin();

  await prisma.$transaction(async (tx) => {
    const target = await tx.appointment.findUnique({
      where: { id: appointmentId },
      select: { id: true, doctorId: true, appointmentDate: true, status: true },
    });

    if (!target || target.status !== "TERDAFTAR") {
      return;
    }

    await tx.appointment.updateMany({
      where: {
        doctorId: target.doctorId,
        appointmentDate: target.appointmentDate,
        status: "TERDAFTAR",
        calledAt: { not: null },
      },
      data: { calledAt: null },
    });

    await tx.appointment.update({
      where: { id: target.id },
      data: { calledAt: new Date() },
    });
  });

  revalidatePath("/admin");
  revalidatePath("/janji-temu/saya");
}

export async function completeAppointmentAction(formData: FormData) {
  await requireAdmin();

  const appointmentId = Number(formData.get("appointmentId"));
  const note = String(formData.get("diagnosis") ?? "").trim();
  if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
    return;
  }

  const existing = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: { appointmentDate: true },
  });
  if (!existing || dateFromPrismaDate(existing.appointmentDate) > getJakartaNow().date) {
    return;
  }

  await prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      status: "SELESAI_DIPERIKSA",
      diagnosis: note || null,
      calledAt: null,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/janji-temu");
  revalidatePath("/janji-temu/saya");
}

export async function cancelByAdminAppointmentAction(formData: FormData) {
  await requireAdmin();

  const appointmentId = Number(formData.get("appointmentId"));
  const reason = String(formData.get("diagnosis") ?? "").trim();
  if (!Number.isInteger(appointmentId) || appointmentId <= 0 || !reason) {
    return;
  }

  await prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      status: "BATAL",
      diagnosis: reason,
      calledAt: null,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/janji-temu");
  revalidatePath("/janji-temu");
  revalidatePath("/janji-temu/saya");
}
