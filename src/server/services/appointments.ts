import { Prisma, type AppointmentStatus } from "@prisma/client";

import {
  dateToPrismaDate,
  formatDateLong,
  getJakartaNow,
  parseDateOnly,
} from "@/lib/datetime";
import { prisma } from "@/lib/prisma";
import { getDayLabel } from "@/lib/schedule";

export type BookingResult =
  | { ok: true; appointmentId: number; queueNumber: number }
  | { ok: false; error: string };

export type ServiceResult = { ok: true } | { ok: false; error: string };

const transactionOptions = { maxWait: 10000, timeout: 15000 };

function isPrismaError(error: unknown, code: string) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

export async function bookAppointment(
  patientId: number,
  scheduleId: number,
  appointmentDate: string,
): Promise<BookingResult> {
  const parsedDate = parseDateOnly(appointmentDate);
  if (!parsedDate) {
    return { ok: false, error: "Tanggal janji temu tidak valid." };
  }

  const now = getJakartaNow();
  if (appointmentDate < now.date) {
    return { ok: false, error: "Tanggal janji temu tidak boleh lewat dari hari ini." };
  }

  const scheduleMeta = await prisma.doctorSchedule.findUnique({
    where: { id: scheduleId },
    select: { doctorId: true },
  });

  if (!scheduleMeta) {
    return { ok: false, error: "Jadwal praktik tidak ditemukan." };
  }

  const prismaDate = dateToPrismaDate(appointmentDate);

  try {
    return await prisma.$transaction(async (tx) => {
      // Kunci baris dokter agar pemesanan untuk dokter yang sama berjalan berurutan.
      await tx.$queryRaw`SELECT id FROM doctors WHERE id = ${scheduleMeta.doctorId} FOR UPDATE`;

      const schedule = await tx.doctorSchedule.findUnique({
        where: { id: scheduleId },
        include: { doctor: { select: { name: true } } },
      });

      if (!schedule) {
        return { ok: false as const, error: "Jadwal praktik tidak ditemukan." };
      }

      if (parsedDate.dayOfWeek !== schedule.dayOfWeek) {
        return {
          ok: false as const,
          error: `Tanggal ${formatDateLong(appointmentDate)} bukan hari praktik ${getDayLabel(schedule.dayOfWeek)} untuk ${schedule.doctor.name}.`,
        };
      }

      const currentNow = getJakartaNow();

      if (appointmentDate < currentNow.date) {
        return {
          ok: false as const,
          error: "Tanggal janji temu tidak boleh lewat dari hari ini.",
        };
      }

      if (appointmentDate === currentNow.date && schedule.endTime <= currentNow.time) {
        return {
          ok: false as const,
          error: "Jadwal praktik hari ini sudah selesai dan tidak dapat dipesan.",
        };
      }

      const duplicate = await tx.appointment.findFirst({
        where: {
          patientId,
          scheduleId,
          appointmentDate: prismaDate,
          status: { not: "BATAL" },
        },
        select: { id: true },
      });

      if (duplicate) {
        return {
          ok: false as const,
          error: "Anda sudah memiliki janji temu aktif pada jadwal dan tanggal tersebut.",
        };
      }

      const activeCount = await tx.appointment.count({
        where: {
          scheduleId,
          appointmentDate: prismaDate,
          status: { not: "BATAL" },
        },
      });

      if (activeCount >= schedule.quota) {
        return {
          ok: false as const,
          error: "Kuota jadwal ini sudah penuh untuk tanggal tersebut.",
        };
      }

      const maxQueue = await tx.appointment.aggregate({
        where: {
          doctorId: schedule.doctorId,
          appointmentDate: prismaDate,
        },
        _max: { queueNumber: true },
      });

      const queueNumber = (maxQueue._max.queueNumber ?? 0) + 1;

      const appointment = await tx.appointment.create({
        data: {
          patientId,
          doctorId: schedule.doctorId,
          scheduleId,
          appointmentDate: prismaDate,
          queueNumber,
          status: "TERDAFTAR",
        },
        select: { id: true },
      });

      return {
        ok: true as const,
        appointmentId: appointment.id,
        queueNumber,
      };
    }, transactionOptions);
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return {
        ok: false,
        error: "Nomor antrean bentrok dengan proses lain. Silakan coba lagi.",
      };
    }
    console.error("Gagal membuat janji temu:", error);
    return {
      ok: false,
      error: "Janji temu gagal dibuat karena kendala server. Silakan coba lagi.",
    };
  }
}

export async function cancelAppointmentByPatient(
  patientId: number,
  appointmentId: number,
): Promise<ServiceResult> {
  const appointment = await prisma.appointment.findFirst({
    where: { id: appointmentId, patientId },
    select: { status: true },
  });

  if (!appointment) {
    return { ok: false, error: "Janji temu tidak ditemukan atau bukan milik Anda." };
  }

  if (appointment.status === "BATAL") {
    return { ok: false, error: "Janji temu ini sudah dibatalkan." };
  }

  if (appointment.status === "SELESAI_DIPERIKSA") {
    return {
      ok: false,
      error: "Janji temu yang sudah selesai diperiksa tidak dapat dibatalkan.",
    };
  }

  const updated = await prisma.appointment.updateMany({
    where: { id: appointmentId, patientId, status: "TERDAFTAR" },
    data: { status: "BATAL" },
  });

  if (updated.count === 0) {
    return {
      ok: false,
      error: "Janji temu tidak dapat dibatalkan karena statusnya sudah berubah.",
    };
  }

  return { ok: true };
}

export async function updateAppointmentByAdmin(
  appointmentId: number,
  status: AppointmentStatus,
  diagnosis: string | null,
): Promise<ServiceResult> {
  const existing = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: { id: true, doctorId: true },
  });

  if (!existing) {
    return { ok: false, error: "Data janji temu tidak ditemukan." };
  }

  try {
    return await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM doctors WHERE id = ${existing.doctorId} FOR UPDATE`;

      const current = await tx.appointment.findUnique({
        where: { id: appointmentId },
        select: {
          id: true,
          doctorId: true,
          patientId: true,
          scheduleId: true,
          appointmentDate: true,
          status: true,
        },
      });

      if (!current) {
        return { ok: false as const, error: "Data janji temu tidak ditemukan." };
      }

      if (current.status === "BATAL" && status !== "BATAL") {
        const schedule = await tx.doctorSchedule.findUnique({
          where: { id: current.scheduleId },
          select: { quota: true },
        });

        if (!schedule) {
          return { ok: false as const, error: "Jadwal praktik tidak ditemukan." };
        }

        const activeCount = await tx.appointment.count({
          where: {
            scheduleId: current.scheduleId,
            appointmentDate: current.appointmentDate,
            status: { not: "BATAL" },
            NOT: { id: appointmentId },
          },
        });

        if (activeCount >= schedule.quota) {
          return {
            ok: false as const,
            error:
              "Status tidak dapat diaktifkan karena kuota jadwal pada tanggal tersebut sudah penuh.",
          };
        }

        const duplicate = await tx.appointment.findFirst({
          where: {
            patientId: current.patientId,
            scheduleId: current.scheduleId,
            appointmentDate: current.appointmentDate,
            status: { not: "BATAL" },
            NOT: { id: appointmentId },
          },
          select: { id: true },
        });

        if (duplicate) {
          return {
            ok: false as const,
            error:
              "Status tidak dapat diaktifkan karena pasien sudah memiliki janji temu aktif lain pada jadwal dan tanggal yang sama.",
          };
        }
      }

      await tx.appointment.update({
        where: { id: appointmentId },
        data: { status, diagnosis },
      });

      return { ok: true as const };
    }, transactionOptions);
  } catch (error) {
    console.error("Gagal memperbarui janji temu:", error);
    return {
      ok: false,
      error: "Janji temu gagal diperbarui karena kendala server. Silakan coba lagi.",
    };
  }
}
