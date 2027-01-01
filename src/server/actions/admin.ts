"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getDayLabel } from "@/lib/schedule";
import {
  doctorSchema,
  polyclinicSchema,
  scheduleSchema,
  type AdminFormState,
} from "@/lib/validations/admin";
import { getFieldErrors } from "@/lib/validations/utils";
import { requireAdmin } from "@/server/auth-guard";

function parseId(value: FormDataEntryValue | null) {
  const id = Number(String(value ?? ""));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function revalidateAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/poli");
  revalidatePath("/admin/dokter");
  revalidatePath("/admin/jadwal");
  revalidatePath("/admin/janji-temu");
  revalidatePath("/janji-temu");
}

function isPrismaError(error: unknown, code: string) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

export async function createPolyclinicAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = polyclinicSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const { name } = parsed.data;
  const description = parsed.data.description || null;

  try {
    const existing = await prisma.polyclinic.findFirst({
      where: { name },
      select: { id: true },
    });

    if (existing) {
      return { fieldErrors: { name: ["Nama poli sudah digunakan."] } };
    }

    await prisma.polyclinic.create({
      data: { name, description },
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return { fieldErrors: { name: ["Nama poli sudah digunakan."] } };
    }
    console.error("Gagal menambah poli:", error);
    return { error: "Poli gagal ditambahkan karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/poli?pesan=ditambah");
}

export async function updatePolyclinicAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  if (!id) {
    return { error: "Data poli tidak valid." };
  }

  const parsed = polyclinicSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const { name } = parsed.data;
  const description = parsed.data.description || null;

  try {
    const current = await prisma.polyclinic.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!current) {
      return { error: "Data poli tidak ditemukan." };
    }

    const duplicate = await prisma.polyclinic.findFirst({
      where: { name, NOT: { id } },
      select: { id: true },
    });

    if (duplicate) {
      return { fieldErrors: { name: ["Nama poli sudah digunakan."] } };
    }

    await prisma.polyclinic.update({
      where: { id },
      data: { name, description },
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return { fieldErrors: { name: ["Nama poli sudah digunakan."] } };
    }
    console.error("Gagal mengubah poli:", error);
    return { error: "Perubahan poli gagal disimpan karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/poli?pesan=diubah");
}

export async function deletePolyclinicAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  if (!id) {
    return { error: "Data poli tidak valid." };
  }

  try {
    const polyclinic = await prisma.polyclinic.findUnique({
      where: { id },
      include: { _count: { select: { doctors: true } } },
    });

    if (!polyclinic) {
      return { error: "Data poli tidak ditemukan." };
    }

    if (polyclinic._count.doctors > 0) {
      return {
        error: `Poli "${polyclinic.name}" tidak dapat dihapus karena masih digunakan oleh ${polyclinic._count.doctors} dokter. Pindahkan atau hapus dokter terkait terlebih dahulu.`,
      };
    }

    await prisma.polyclinic.delete({ where: { id } });
  } catch (error) {
    if (isPrismaError(error, "P2003")) {
      return {
        error: "Poli tidak dapat dihapus karena masih digunakan oleh data lain.",
      };
    }
    console.error("Gagal menghapus poli:", error);
    return { error: "Poli gagal dihapus karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/poli?pesan=dihapus");
}

export async function createDoctorAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = doctorSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    specialization: String(formData.get("specialization") ?? ""),
    polyclinicId: String(formData.get("polyclinicId") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  try {
    const polyclinic = await prisma.polyclinic.findUnique({
      where: { id: parsed.data.polyclinicId },
      select: { id: true },
    });

    if (!polyclinic) {
      return { fieldErrors: { polyclinicId: ["Poli yang dipilih tidak ditemukan."] } };
    }

    await prisma.doctor.create({
      data: {
        name: parsed.data.name,
        specialization: parsed.data.specialization,
        polyclinicId: parsed.data.polyclinicId,
      },
    });
  } catch (error) {
    if (isPrismaError(error, "P2003")) {
      return { fieldErrors: { polyclinicId: ["Poli yang dipilih tidak ditemukan."] } };
    }
    console.error("Gagal menambah dokter:", error);
    return { error: "Dokter gagal ditambahkan karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/dokter?pesan=ditambah");
}

export async function updateDoctorAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  if (!id) {
    return { error: "Data dokter tidak valid." };
  }

  const parsed = doctorSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    specialization: String(formData.get("specialization") ?? ""),
    polyclinicId: String(formData.get("polyclinicId") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  try {
    const current = await prisma.doctor.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!current) {
      return { error: "Data dokter tidak ditemukan." };
    }

    const polyclinic = await prisma.polyclinic.findUnique({
      where: { id: parsed.data.polyclinicId },
      select: { id: true },
    });

    if (!polyclinic) {
      return { fieldErrors: { polyclinicId: ["Poli yang dipilih tidak ditemukan."] } };
    }

    await prisma.doctor.update({
      where: { id },
      data: {
        name: parsed.data.name,
        specialization: parsed.data.specialization,
        polyclinicId: parsed.data.polyclinicId,
      },
    });
  } catch (error) {
    if (isPrismaError(error, "P2003")) {
      return { fieldErrors: { polyclinicId: ["Poli yang dipilih tidak ditemukan."] } };
    }
    console.error("Gagal mengubah dokter:", error);
    return { error: "Perubahan dokter gagal disimpan karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/dokter?pesan=diubah");
}

export async function deleteDoctorAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  if (!id) {
    return { error: "Data dokter tidak valid." };
  }

  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        _count: { select: { schedules: true, appointments: true } },
      },
    });

    if (!doctor) {
      return { error: "Data dokter tidak ditemukan." };
    }

    if (doctor._count.appointments > 0) {
      return {
        error: `Dokter "${doctor.name}" tidak dapat dihapus karena masih memiliki ${doctor._count.appointments} janji temu.`,
      };
    }

    if (doctor._count.schedules > 0) {
      return {
        error: `Dokter "${doctor.name}" tidak dapat dihapus karena masih memiliki ${doctor._count.schedules} jadwal praktik. Hapus jadwal terlebih dahulu.`,
      };
    }

    await prisma.doctor.delete({ where: { id } });
  } catch (error) {
    if (isPrismaError(error, "P2003")) {
      return {
        error: "Dokter tidak dapat dihapus karena masih digunakan oleh data lain.",
      };
    }
    console.error("Gagal menghapus dokter:", error);
    return { error: "Dokter gagal dihapus karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/dokter?pesan=dihapus");
}

export async function createScheduleAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = scheduleSchema.safeParse({
    doctorId: String(formData.get("doctorId") ?? ""),
    dayOfWeek: String(formData.get("dayOfWeek") ?? ""),
    startTime: String(formData.get("startTime") ?? ""),
    endTime: String(formData.get("endTime") ?? ""),
    quota: String(formData.get("quota") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const { doctorId, dayOfWeek, startTime, endTime, quota } = parsed.data;

  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      select: { id: true },
    });

    if (!doctor) {
      return { fieldErrors: { doctorId: ["Dokter yang dipilih tidak ditemukan."] } };
    }

    const conflict = await prisma.doctorSchedule.findFirst({
      where: {
        doctorId,
        dayOfWeek,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
      select: { startTime: true, endTime: true },
    });

    if (conflict) {
      return {
        fieldErrors: {
          startTime: [
            `Jadwal bentrok dengan jadwal dokter yang sama pada ${getDayLabel(dayOfWeek)} pukul ${conflict.startTime}–${conflict.endTime}.`,
          ],
        },
      };
    }

    await prisma.doctorSchedule.create({
      data: { doctorId, dayOfWeek, startTime, endTime, quota },
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return {
        fieldErrors: {
          startTime: ["Jadwal dokter pada hari dan jam mulai tersebut sudah ada."],
        },
      };
    }
    if (isPrismaError(error, "P2003")) {
      return { fieldErrors: { doctorId: ["Dokter yang dipilih tidak ditemukan."] } };
    }
    console.error("Gagal menambah jadwal:", error);
    return { error: "Jadwal gagal ditambahkan karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/jadwal?pesan=ditambah");
}

export async function updateScheduleAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  if (!id) {
    return { error: "Data jadwal tidak valid." };
  }

  const parsed = scheduleSchema.safeParse({
    doctorId: String(formData.get("doctorId") ?? ""),
    dayOfWeek: String(formData.get("dayOfWeek") ?? ""),
    startTime: String(formData.get("startTime") ?? ""),
    endTime: String(formData.get("endTime") ?? ""),
    quota: String(formData.get("quota") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const { doctorId, dayOfWeek, startTime, endTime, quota } = parsed.data;

  try {
    const current = await prisma.doctorSchedule.findUnique({
      where: { id },
      select: {
        id: true,
        doctorId: true,
        dayOfWeek: true,
        _count: { select: { appointments: true } },
      },
    });

    if (!current) {
      return { error: "Data jadwal tidak ditemukan." };
    }

    if (
      current._count.appointments > 0 &&
      (doctorId !== current.doctorId || dayOfWeek !== current.dayOfWeek)
    ) {
      return {
        error:
          "Jadwal ini sudah memiliki janji temu. Hari dan dokter tidak dapat diubah; hanya jam dan kuota yang dapat disesuaikan.",
      };
    }

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      select: { id: true },
    });

    if (!doctor) {
      return { fieldErrors: { doctorId: ["Dokter yang dipilih tidak ditemukan."] } };
    }

    const conflict = await prisma.doctorSchedule.findFirst({
      where: {
        doctorId,
        dayOfWeek,
        NOT: { id },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
      select: { startTime: true, endTime: true },
    });

    if (conflict) {
      return {
        fieldErrors: {
          startTime: [
            `Jadwal bentrok dengan jadwal dokter yang sama pada ${getDayLabel(dayOfWeek)} pukul ${conflict.startTime}–${conflict.endTime}.`,
          ],
        },
      };
    }

    await prisma.doctorSchedule.update({
      where: { id },
      data: { doctorId, dayOfWeek, startTime, endTime, quota },
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return {
        fieldErrors: {
          startTime: ["Jadwal dokter pada hari dan jam mulai tersebut sudah ada."],
        },
      };
    }
    if (isPrismaError(error, "P2003")) {
      return { fieldErrors: { doctorId: ["Dokter yang dipilih tidak ditemukan."] } };
    }
    console.error("Gagal mengubah jadwal:", error);
    return { error: "Perubahan jadwal gagal disimpan karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/jadwal?pesan=diubah");
}

export async function deleteScheduleAction(
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  if (!id) {
    return { error: "Data jadwal tidak valid." };
  }

  try {
    const schedule = await prisma.doctorSchedule.findUnique({
      where: { id },
      include: {
        doctor: { select: { name: true } },
        _count: { select: { appointments: true } },
      },
    });

    if (!schedule) {
      return { error: "Data jadwal tidak ditemukan." };
    }

    if (schedule._count.appointments > 0) {
      return {
        error: `Jadwal ${getDayLabel(schedule.dayOfWeek)} pukul ${schedule.startTime}–${schedule.endTime} untuk ${schedule.doctor.name} tidak dapat dihapus karena masih memiliki ${schedule._count.appointments} janji temu.`,
      };
    }

    await prisma.doctorSchedule.delete({ where: { id } });
  } catch (error) {
    if (isPrismaError(error, "P2003")) {
      return {
        error: "Jadwal tidak dapat dihapus karena masih digunakan oleh data lain.",
      };
    }
    console.error("Gagal menghapus jadwal:", error);
    return { error: "Jadwal gagal dihapus karena kendala server. Silakan coba lagi." };
  }

  revalidateAdmin();
  redirect("/admin/jadwal?pesan=dihapus");
}
