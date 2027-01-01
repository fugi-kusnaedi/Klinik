import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StatusBadge } from "@/components/appointments/status-badge";
import { AdminFormPage } from "@/components/admin/admin-form-page";
import { AppointmentForm } from "@/components/admin/appointment-form";
import { formatQueueNumber } from "@/lib/appointment-status";
import { dateFromPrismaDate, formatDateLong } from "@/lib/datetime";
import { prisma } from "@/lib/prisma";
import { updateAppointmentAction } from "@/server/actions/admin-appointments";

export const metadata: Metadata = {
  title: "Ubah Janji Temu — Admin Klinik",
};

export default async function EditAppointmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const appointmentId = Number(id);

  if (!Number.isSafeInteger(appointmentId) || appointmentId <= 0) {
    notFound();
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      patient: { select: { name: true, email: true } },
      doctor: {
        select: {
          name: true,
          specialization: true,
          polyclinic: { select: { name: true } },
        },
      },
      schedule: { select: { startTime: true, endTime: true } },
    },
  });

  if (!appointment) {
    notFound();
  }

  const dateLabel = formatDateLong(dateFromPrismaDate(appointment.appointmentDate));
  const queueLabel = formatQueueNumber(appointment.queueNumber);

  return (
    <AdminFormPage
      title="Ubah Janji Temu"
      description={`Perbarui status dan catatan pemeriksaan untuk ${appointment.patient.name}.`}
      backHref="/admin/janji-temu"
      backLabel="Kembali ke daftar janji temu"
    >
      <section aria-label="Ringkasan janji temu" className="border-2 border-foreground bg-card">
        <div className="flex flex-col gap-4 border-b-2 border-dashed border-foreground p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-base font-bold">
              {dateLabel} · {appointment.schedule.startTime}–{appointment.schedule.endTime} WIB
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase leading-none">
              {appointment.doctor.polyclinic.name}
            </h2>
            <p className="mt-2 text-lg font-bold">{appointment.doctor.name}</p>
            <p className="text-base text-muted-foreground">
              {appointment.doctor.specialization}
            </p>
          </div>
          <div className="border-2 border-foreground bg-background px-4 py-3 text-center sm:min-w-32">
            <p className="font-display text-lg font-bold uppercase">Antrean</p>
            <p className="font-mono text-5xl font-bold leading-none">{queueLabel}</p>
          </div>
        </div>

        <dl className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <dt className="font-bold">Pasien</dt>
            <dd className="mt-1">{appointment.patient.name}</dd>
            <dd className="break-all text-muted-foreground">{appointment.patient.email}</dd>
          </div>
          <div>
            <dt className="font-bold">Status saat ini</dt>
            <dd className="mt-1">
              <StatusBadge status={appointment.status} />
            </dd>
          </div>
        </dl>
      </section>

      <div className="mt-6">
        <AppointmentForm
          action={updateAppointmentAction}
          id={appointment.id}
          initialValues={{
            status: appointment.status,
            diagnosis: appointment.diagnosis ?? "",
          }}
          cancelHref="/admin/janji-temu"
        />
      </div>
    </AdminFormPage>
  );
}
