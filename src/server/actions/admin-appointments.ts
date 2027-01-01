"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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
