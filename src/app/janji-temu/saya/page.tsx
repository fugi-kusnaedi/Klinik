import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import {
  AppointmentTicket,
  type AppointmentTicketData,
  type TodayQueueInfo,
} from "@/components/patient/appointment-ticket";
import { PatientQueueRefresher } from "@/components/patient/patient-queue-refresher";
import { Button } from "@/components/ui/button";
import {
  dateFromPrismaDate,
  dateToPrismaDate,
  formatDateLong,
  getJakartaNow,
} from "@/lib/datetime";
import { getPatientNotice } from "@/lib/patient-notice";
import { prisma } from "@/lib/prisma";
import { requirePatient } from "@/server/auth-guard";

export const metadata: Metadata = {
  title: "Antrean Saya — Klinik",
};

function singleParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export default async function PatientMyAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string | string[] }>;
}) {
  const patientId = await requirePatient();
  const params = await searchParams;
  const now = getJakartaNow();

  const appointments = await prisma.appointment.findMany({
    where: { patientId },
    orderBy: [{ appointmentDate: "desc" }, { queueNumber: "desc" }],
    include: {
      doctor: {
        select: {
          name: true,
          specialization: true,
          polyclinic: { select: { name: true } },
        },
      },
      schedule: {
        select: { startTime: true, endTime: true },
      },
    },
  });

  const todayDate = dateToPrismaDate(now.date);
  const todayRegisteredDoctorIds = Array.from(
    new Set(
      appointments
        .filter((a) => dateFromPrismaDate(a.appointmentDate) === now.date && a.status === "TERDAFTAR")
        .map((a) => a.doctorId),
    ),
  );

  const todayQueueByDoctor = new Map<
    number,
    { calledQueueNumber: number | null; activeQueueNumbers: number[] }
  >();

  if (todayRegisteredDoctorIds.length > 0) {
    const todayActive = await prisma.appointment.findMany({
      where: {
        appointmentDate: todayDate,
        doctorId: { in: todayRegisteredDoctorIds },
        status: "TERDAFTAR",
      },
      select: {
        doctorId: true,
        queueNumber: true,
        calledAt: true,
      },
      orderBy: { queueNumber: "asc" },
    });

    for (const row of todayActive) {
      const entry = todayQueueByDoctor.get(row.doctorId) ?? {
        calledQueueNumber: null,
        activeQueueNumbers: [],
      };
      entry.activeQueueNumbers.push(row.queueNumber);
      if (row.calledAt !== null) {
        entry.calledQueueNumber = row.queueNumber;
      }
      todayQueueByDoctor.set(row.doctorId, entry);
    }
  }

  const todayInfoByAppointmentId = new Map<number, TodayQueueInfo>();
  for (const appointment of appointments) {
    if (
      dateFromPrismaDate(appointment.appointmentDate) === now.date &&
      appointment.status === "TERDAFTAR"
    ) {
      const docQueue = todayQueueByDoctor.get(appointment.doctorId);
      const calledQueueNumber = docQueue?.calledQueueNumber ?? null;
      const aheadCount = (docQueue?.activeQueueNumbers ?? []).filter(
        (num) => num < appointment.queueNumber,
      ).length;
      todayInfoByAppointmentId.set(appointment.id, {
        calledQueueNumber,
        aheadCount,
        isCalled: appointment.calledAt !== null,
      });
    }
  }

  const tickets: AppointmentTicketData[] = appointments.map((appointment) => ({
    id: appointment.id,
    queueNumber: appointment.queueNumber,
    appointmentDate: dateFromPrismaDate(appointment.appointmentDate),
    status: appointment.status,
    diagnosis: appointment.diagnosis,
    doctor: appointment.doctor,
    schedule: appointment.schedule,
  }));

  const notice = getPatientNotice(singleParam(params.pesan));

  return (
    <main className="mx-auto max-w-4xl px-5 py-8">
      <PatientQueueRefresher />
      <Link
        href="/janji-temu"
        className="inline-flex min-h-12 items-center gap-2 text-base font-bold underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
        Kembali ke jadwal
      </Link>

      <header className="mt-2 border-b-2 border-foreground pb-5">
        <p className="font-mono text-base font-bold">
          Pasien · {formatDateLong(now.date)} WIB
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase leading-none sm:text-5xl">
          Antrean Saya
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          Semua janji temu milik akun Anda, termasuk yang sudah selesai atau dibatalkan. Janji
          berstatus Terdaftar dapat dibatalkan.
        </p>
      </header>

      {notice ? (
        <div className="mt-5">
          <FormAlert tone="success">{notice}</FormAlert>
        </div>
      ) : null}

      {tickets.length === 0 ? (
        <div className="mt-6 border-2 border-dashed border-foreground bg-card px-5 py-8">
          <p className="font-display text-2xl font-bold uppercase">Belum ada antrean</p>
          <p className="mt-2 max-w-xl text-base text-muted-foreground">
            Anda belum memiliki janji temu. Pilih jadwal praktik untuk membuat janji temu pertama.
          </p>
          <Button asChild className="mt-5">
            <Link href="/janji-temu">Pilih jadwal dokter</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {tickets.map((ticket, index) => (
            <AppointmentTicket
              key={ticket.id}
              appointment={ticket}
              todayQueueInfo={todayInfoByAppointmentId.get(ticket.id)}
              justCreated={singleParam(params.pesan) === "dibuat" && index === 0}
            />
          ))}
        </div>
      )}
    </main>
  );
}