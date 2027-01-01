import { z } from "zod";
import type { AppointmentStatus } from "@prisma/client";

import { parseDateOnly } from "@/lib/datetime";

export type AppointmentFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

const idString = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .regex(/^\d+$/, message)
    .transform((value) => Number(value))
    .refine((value) => Number.isSafeInteger(value) && value > 0, message);

export const bookingSchema = z.object({
  scheduleId: idString("Jadwal praktik tidak valid."),
  appointmentDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal janji temu tidak valid.")
    .refine((value) => parseDateOnly(value) !== null, "Tanggal janji temu tidak valid."),
});

export const appointmentUpdateSchema = z.object({
  status: z
    .string()
    .trim()
    .refine(
      (value) => ["TERDAFTAR", "SELESAI_DIPERIKSA", "BATAL"].includes(value),
      "Pilih status yang valid.",
    )
    .transform((value) => value as AppointmentStatus),
  diagnosis: z.string().trim().max(2000, "Catatan maksimal 2000 karakter."),
});
