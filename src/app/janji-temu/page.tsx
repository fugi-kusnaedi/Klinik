import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Info } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import {
  ScheduleBoard,
  type BoardDoctor,
  type ScheduleDateOption,
} from "@/components/patient/schedule-board";
import { Button } from "@/components/ui/button";
import {
  dateFromPrismaDate,
  dateToPrismaDate,
  formatDateLong,
  getJakartaNow,
} from "@/lib/datetime";
import { getDayLabel } from "@/lib/schedule";
import { getNextScheduleDates } from "@/lib/schedule-dates";
import { getPatientNotice } from "@/lib/patient-notice";
import { prisma } from "@/lib/prisma";
import { requirePatient } from "@/server/auth-guard";
import { createAppointmentAction } from "@/server/actions/appointments";

export const metadata: Metadata = {
  title: "Janji Temu — Klinik",
};

type SlotUsage = { count: number; selfBooked: boolean };

export default async function PatientAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string | string[] }>;
}) {
  const patientId = await requirePatient();
  const params = await searchParams;
  const now = getJakartaNow();

  const schedules = await prisma.doctorSchedule.findMany({
    orderBy: [
      { doctor: { polyclinic: { name: "asc" } } },
      { doctor: { name: "asc" } },
      { startTime: "asc" },
    ],
    include: {
      doctor: {
        select: {
          id: true,
          name: true,
          specialization: true,
          polyclinic: { select: { id: true, name: true } },
        },
      },
    },
  });

  const datesBySchedule = new Map<number, string[]>();
  const candidateDates = new Set<string>();

  for (const schedule of schedules) {
    const dates = getNextScheduleDates(schedule.dayOfWeek, now.date, 4);
    datesBySchedule.set(schedule.id, dates);

    for (const date of dates) {
      candidateDates.add(date);
    }
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      status: { not: "BATAL" },
      appointmentDate: { in: [...candidateDates].map(dateToPrismaDate) },
    },
    select: {
      scheduleId: true,
      patientId: true,
      appointmentDate: true,
    },
  });

  const usageBySlot = new Map<string, SlotUsage>();

  for (const appointment of appointments) {
    const key = `${appointment.scheduleId}:${dateFromPrismaDate(appointment.appointmentDate)}`;
    const current = usageBySlot.get(key) ?? { count: 0, selfBooked: false };
    current.count += 1;

    if (appointment.patientId === patientId) {
      current.selfBooked = true;
    }

    usageBySlot.set(key, current);
  }

  const doctorMap = new Map<number, BoardDoctor>();

  for (const schedule of schedules) {
    const { doctor } = schedule;
    let entry = doctorMap.get(doctor.id);

    if (!entry) {
      entry = {
        id: doctor.id,
        name: doctor.name,
        specialization: doctor.specialization,
        polyclinic: { id: doctor.polyclinic.id, name: doctor.polyclinic.name },
        schedules: [],
      };
      doctorMap.set(doctor.id, entry);
    }

    const dates: ScheduleDateOption[] = (datesBySchedule.get(schedule.id) ?? []).map((date) => {
      const usage =
        usageBySlot.get(`${schedule.id}:${date}`) ?? { count: 0, selfBooked: false };
      const remaining = Math.max(0, schedule.quota - usage.count);
      const disabledReason = usage.selfBooked
        ? "booked"
        : date === now.date && schedule.endTime <= now.time
          ? "ended"
          : remaining <= 0
            ? "full"
            : null;

      return { date, remaining, quota: schedule.quota, disabledReason };
    });

    entry.schedules.push({
      id: schedule.id,
      dayOfWeek: schedule.dayOfWeek,
      dayLabel: getDayLabel(schedule.dayOfWeek),
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      dates,
    });
  }

  const doctors = [...doctorMap.values()];
  const polyclinics = [
    ...new Map(
      doctors.map((doctor) => [doctor.polyclinic.id, doctor.polyclinic] as const),
    ).values(),
  ];

  const notice = getPatientNotice(params.pesan);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="border-b-2 border-foreground pb-5">
        <div>
          <p className="font-mono text-base font-bold">Papan jadwal · WIB</p>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase leading-none sm:text-5xl">
            Janji Temu
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            Jadwal mingguan semua dokter, dikelompokkan per dokter. Ketuk jadwal untuk memilih
            dari empat tanggal terdekat beserta sisa kuota.
          </p>
        </div>
        <p className="mt-3 inline-flex items-center gap-2 font-mono text-base font-bold">
          <CalendarDays aria-hidden="true" className="size-5" />
          Hari ini: {formatDateLong(now.date)} WIB
        </p>
      </header>

      {notice ? (
        <div className="mt-5">
          <FormAlert tone="success">{notice}</FormAlert>
        </div>
      ) : null}

      <section aria-labelledby="jadwal-title" className="mt-8">
        <div className="border-b-2 border-foreground pb-3">
          <h2
            id="jadwal-title"
            className="font-display text-3xl font-bold uppercase leading-none"
          >
            Jadwal Praktik
          </h2>
          <p className="mt-2 max-w-2xl text-base text-muted-foreground">
            Pilih poli di bawah, lalu ketuk jadwal dokter. Tanggal yang penuh, sudah lewat, atau
            sudah dipesan tidak dapat dipilih.
          </p>
        </div>

        <div className="mt-5 flex items-start gap-3 border-l-4 border-secondary bg-card px-4 py-3">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p className="text-base text-muted-foreground">
            Sisa kuota dihitung dari janji berstatus Terdaftar dan Selesai Diperiksa. Nomor antrean
            tidak dipakai ulang setelah dibatalkan.
          </p>
        </div>

        {schedules.length === 0 ? (
          <div className="mt-5 border-2 border-dashed border-foreground bg-card px-5 py-8">
            <p className="font-display text-2xl font-bold uppercase">
              Belum ada jadwal praktik
            </p>
            <p className="mt-2 max-w-xl text-base text-muted-foreground">
              Belum ada jadwal praktik dokter. Admin klinik perlu menambahkan jadwal terlebih
              dahulu.
            </p>
          </div>
        ) : (
          <div className="mt-5">
            <ScheduleBoard
              doctors={doctors}
              polyclinics={polyclinics}
              bookAction={createAppointmentAction}
            />
          </div>
        )}
      </section>
    </main>
  );
}