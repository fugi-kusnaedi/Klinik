import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminFormPage } from "@/components/admin/admin-form-page";
import { ScheduleForm } from "@/components/admin/schedule-form";
import { prisma } from "@/lib/prisma";
import { getDayLabel } from "@/lib/schedule";
import { updateScheduleAction } from "@/server/actions/admin";

export const metadata: Metadata = {
  title: "Ubah Jadwal — Admin Klinik",
};

export default async function EditSchedulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    notFound();
  }

  const [schedule, doctors] = await Promise.all([
    prisma.doctorSchedule.findUnique({
      where: { id },
      include: {
        doctor: { select: { name: true } },
        _count: { select: { appointments: true } },
      },
    }),
    prisma.doctor.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        polyclinic: { select: { name: true } },
      },
    }),
  ]);

  if (!schedule) {
    notFound();
  }

  const doctorOptions = doctors.map((doctor) => ({
    id: doctor.id,
    name: doctor.name,
    polyclinicName: doctor.polyclinic.name,
  }));

  return (
    <AdminFormPage
      title="Ubah Jadwal"
      description={`Perbarui jadwal ${schedule.doctor.name} hari ${getDayLabel(schedule.dayOfWeek)} pukul ${schedule.startTime}–${schedule.endTime}.`}
      backHref="/admin/jadwal"
      backLabel="Kembali ke daftar jadwal"
    >
      <ScheduleForm
        action={updateScheduleAction}
        id={schedule.id}
        doctors={doctorOptions}
        lockDoctorAndDay={schedule._count.appointments > 0}
        initialValues={{
          doctorId: schedule.doctorId,
          dayOfWeek: schedule.dayOfWeek,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          quota: schedule.quota,
        }}
        submitLabel="Simpan Perubahan"
        cancelHref="/admin/jadwal"
      />
    </AdminFormPage>
  );
}
