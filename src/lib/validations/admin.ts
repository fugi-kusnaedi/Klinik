import { z } from "zod";

export type AdminFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

const idString = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .regex(/^\d+$/, message)
    .transform((value) => Number(value))
    .refine((value) => Number.isSafeInteger(value) && value > 0, message);

export const polyclinicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama poli minimal 2 karakter.")
    .max(100, "Nama poli maksimal 100 karakter."),
  description: z.string().trim().max(255, "Deskripsi maksimal 255 karakter."),
});

export const doctorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama dokter minimal 2 karakter.")
    .max(100, "Nama dokter maksimal 100 karakter."),
  specialization: z
    .string()
    .trim()
    .min(2, "Spesialisasi minimal 2 karakter.")
    .max(100, "Spesialisasi maksimal 100 karakter."),
  polyclinicId: idString("Pilih poli yang valid."),
});

export const scheduleSchema = z
  .object({
    doctorId: idString("Pilih dokter yang valid."),
    dayOfWeek: z
      .string()
      .trim()
      .min(1, "Pilih hari praktik.")
      .regex(/^[1-7]$/, "Pilih hari yang valid.")
      .transform((value) => Number(value)),
    startTime: z
      .string()
      .trim()
      .regex(timePattern, "Jam mulai wajib diisi dengan format HH:MM."),
    endTime: z
      .string()
      .trim()
      .regex(timePattern, "Jam selesai wajib diisi dengan format HH:MM."),
    quota: z
      .string()
      .trim()
      .min(1, "Kuota wajib diisi.")
      .regex(/^\d+$/, "Kuota harus bilangan bulat minimal 1.")
      .transform((value) => Number(value))
      .refine((value) => value >= 1, "Kuota minimal 1.")
      .refine((value) => value <= 10000, "Kuota maksimal 10.000."),
  })
  .refine(
    (data) => {
      if (!timePattern.test(data.startTime) || !timePattern.test(data.endTime)) {
        return true;
      }
      return data.endTime > data.startTime;
    },
    {
      path: ["endTime"],
      message: "Jam selesai harus setelah jam mulai.",
    },
  );
