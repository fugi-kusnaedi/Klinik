"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { bookingSchema, type AppointmentFormState } from "@/lib/validations/appointment";
import { getFieldErrors } from "@/lib/validations/utils";
import { requirePatient } from "@/server/auth-guard";
import {
  bookAppointment,
  cancelAppointmentByPatient,
} from "@/server/services/appointments";

function parseId(value: FormDataEntryValue | null) {
  const id = Number(String(value ?? ""));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function revalidateAppointments() {
  revalidatePath("/janji-temu");
  revalidatePath("/janji-temu/saya");
  revalidatePath("/admin");
  revalidatePath("/admin/janji-temu");
  revalidatePath("/admin/jadwal");
}

export async function createAppointmentAction(
  _previousState: AppointmentFormState,
  formData: FormData,
): Promise<AppointmentFormState> {
  const patientId = await requirePatient();

  const parsed = bookingSchema.safeParse({
    scheduleId: String(formData.get("scheduleId") ?? ""),
    appointmentDate: String(formData.get("appointmentDate") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const result = await bookAppointment(
    patientId,
    parsed.data.scheduleId,
    parsed.data.appointmentDate,
  );

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAppointments();
  redirect("/janji-temu/saya?pesan=dibuat");
}

export async function cancelAppointmentAction(
  _previousState: AppointmentFormState,
  formData: FormData,
): Promise<AppointmentFormState> {
  const patientId = await requirePatient();
  const appointmentId = parseId(formData.get("id"));

  if (!appointmentId) {
    return { error: "Data janji temu tidak valid." };
  }

  const result = await cancelAppointmentByPatient(patientId, appointmentId);

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAppointments();
  redirect("/janji-temu/saya?pesan=dibatalkan");
}
