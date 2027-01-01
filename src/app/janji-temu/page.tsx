import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Info } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { AppointmentTicket } from "@/components/patient/appointment-ticket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  dateFromPrismaDate,
  dateToPrismaDate,
  formatDateLong,
  getJakartaNow,
  parseDateOnly,
} from "@/lib/datetime";
import { getPatientNotice } from "@/lib/patient-notice";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { requirePatient } from "@/server/auth-guard";

export const metadata: Metadata = {
  title: "Janji Temu — Klinik",
};

function singleParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export default async function PatientAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ tanggal?: string | string[]; pesan?: string | string[] }>;
}) {
  const patientId = await requirePatient();
  const params = await searchParams;
  const now = getJakartaNow();

  const rawDate = singleParam(params.tanggal);
  let selectedDate = now.date;
  let dateError: string | null = null;

  if (rawDate) {
    const parsed = parseDateOnly(rawDate);
    if (!parsed) {
      dateError = "Format tanggal tidak valid. Menampilkan jadwal hari ini.";
    } else if (rawDate < now.date) {
      dateError = "Tanggal tidak boleh lewat dari hari ini. Menampilkan jadwal hari ini.";
    } else {
      selectedDate = rawDate;
    }
  }

  const selectedParsed = parseDateOnly(selectedDate) ?? parseDateOnly(now.date)!;
  const prismaDate = dateToPrismaDate(selectedDate);

  const [schedules, appointments] = await Promise.all([
    prisma.doctorSchedule.findMany({
      where: { dayOfWeek: selectedParsed.dayOfWeek },
      orderBy: [{ startTime: "asc" }, { doctor: { name: "asc" } }],
      include: {
        doctor: {
          select: {
            name: true,
            specialization: true,
            polyclinic: { select: { name: true } },
          },
        },
        appointments: {
          where: {
            appointmentDate: prismaDate,
            status: { not: "BATAL" },
          },
          select: { patientId: true },
        },
      },
    }),
    prisma.appointment.findMany({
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
    }),
  ]);

  const notice = getPatientNotice(params.pesan);
  const tickets = appointments.map((appointment) => ({
    id: appointment.id,
    queueNumber: appointment.queueNumber,
    appointmentDate: dateFromPrismaDate(appointment.appointmentDate),
    status: appointment.status,
    diagnosis: appointment.diagnosis,
    doctor: appointment.doctor,
    schedule: appointment.schedule,
  }));

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="border-b-2 border-foreground pb-5">
        <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">Janji Temu</h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground">
          Pilih tanggal kunjungan untuk melihat jadwal dan sisa kuota, lalu buat janji temu. Karcis
          antrean Anda tampil di bagian bawah halaman ini.
        </p>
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
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="jadwal-title"
              className="font-display text-3xl font-bold uppercase leading-none"
            >
              Jadwal Praktik
            </h2>
            <p className="mt-2 max-w-xl text-base text-muted-foreground">
              Pilih tanggal sesuai hari praktik dokter. Jadwal hari ini yang jamnya sudah selesai
              tidak dapat dipesan.
            </p>
          </div>

          <form
            method="get"
            action="/janji-temu"
            className="flex w-full flex-col gap-3 sm:flex-row sm:items-end md:w-auto"
          >
            <div className="w-full space-y-2 sm:w-auto">
              <Label htmlFor="tanggal-kunjungan">Tanggal kunjungan</Label>
              <Input
                id="tanggal-kunjungan"
                name="tanggal"
                type="date"
                min={now.date}
                defaultValue={selectedDate}
                autoComplete="off"
                className="w-full sm:w-48"
                required
              />
            </div>
            <Button type="submit" variant="outline" className="w-full sm:w-auto">
              Tampilkan
            </Button>
          </form>
        </div>

        {dateError ? (
          <div className="mt-4">
            <FormAlert>{dateError}</FormAlert>
          </div>
        ) : null}

        <div className="mt-5 flex items-start gap-3 border-l-4 border-secondary bg-card px-4 py-3">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-mono text-base font-bold">{formatDateLong(selectedDate)}</p>
            <p className="text-base text-muted-foreground">
              Sisa kuota dihitung dari janji berstatus Terdaftar dan Selesai Diperiksa.
            </p>
          </div>
        </div>

        {schedules.length === 0 ? (
          <div className="mt-5 border-2 border-dashed border-foreground bg-card px-5 py-8">
            <p className="font-display text-2xl font-bold uppercase">Tidak ada jadwal praktik</p>
            <p className="mt-2 max-w-xl text-base text-muted-foreground">
              Belum ada jadwal praktik dokter pada {formatDateLong(selectedDate)}. Pilih tanggal
              lain yang sesuai hari praktik.
            </p>
          </div>
        ) : (
          <div className="mt-5 border-2 border-foreground bg-background">
            <div
              aria-hidden="true"
              className="hidden border-b-2 border-foreground bg-primary px-4 py-3 text-primary-foreground lg:grid lg:grid-cols-[10rem_minmax(0,1.5fr)_minmax(0,1fr)_8rem_10rem] lg:gap-4"
            >
              <span className="font-bold">Jam</span>
              <span className="font-bold">Dokter</span>
              <span className="font-bold">Poli</span>
              <span className="font-bold">Sisa kuota</span>
              <span className="font-bold">Aksi</span>
            </div>

            <ul className="divide-y-2 divide-foreground">
              {schedules.map((schedule) => {
                const alreadyBooked = schedule.appointments.some(
                  (appointment) => appointment.patientId === patientId,
                );
                const remaining = Math.max(0, schedule.quota - schedule.appointments.length);
                const endedToday =
                  selectedDate === now.date && schedule.endTime <= now.time;
                const lowQuota = remaining > 0 && remaining <= 2;

                return (
                  <li
                    key={schedule.id}
                    className="p-4 lg:grid lg:grid-cols-[10rem_minmax(0,1.5fr)_minmax(0,1fr)_8rem_10rem] lg:items-center lg:gap-4 lg:px-4 lg:py-4"
                  >
                    <div>
                      <p className="mb-1 text-base text-muted-foreground lg:sr-only">Jam</p>
                      <p className="font-mono text-2xl font-bold leading-none">
                        {schedule.startTime}
                      </p>
                      <p className="mt-1 font-mono text-base text-muted-foreground">
                        s.d. {schedule.endTime} WIB
                      </p>
                    </div>

                    <div className="mt-4 lg:mt-0">
                      <p className="mb-1 text-base text-muted-foreground lg:sr-only">Dokter</p>
                      <p className="text-lg font-bold">{schedule.doctor.name}</p>
                      <p className="text-base text-muted-foreground">
                        {schedule.doctor.specialization}
                      </p>
                    </div>

                    <div className="mt-4 lg:mt-0">
                      <p className="mb-1 text-base text-muted-foreground lg:sr-only">Poli</p>
                      <p className="text-base font-bold">{schedule.doctor.polyclinic.name}</p>
                    </div>

                    <div className="mt-4 lg:mt-0">
                      <p className="mb-1 text-base text-muted-foreground lg:sr-only">
                        Sisa kuota
                      </p>
                      <p className="flex items-baseline gap-2">
                        <span
                          className={cn(
                            "inline-flex min-w-10 justify-center border-2 border-foreground px-2 py-0.5 font-mono text-2xl font-bold",
                            remaining === 0
                              ? "bg-muted"
                              : lowQuota
                                ? "bg-secondary"
                                : "bg-card",
                          )}
                        >
                          {remaining}
                        </span>
                        <span className="font-mono text-base text-muted-foreground">
                          / {schedule.quota}
                        </span>
                      </p>
                    </div>

                    <div className="mt-4 lg:mt-0">
                      {alreadyBooked ? (
                        <span className="inline-flex min-h-12 w-full items-center justify-center border-2 border-primary bg-background px-3 text-center text-base font-bold text-primary">
                          Sudah terdaftar
                        </span>
                      ) : endedToday ? (
                        <span className="inline-flex min-h-12 w-full items-center justify-center border-2 border-foreground bg-muted px-3 text-center text-base font-bold">
                          Jam selesai
                        </span>
                      ) : remaining <= 0 ? (
                        <span className="inline-flex min-h-12 w-full items-center justify-center border-2 border-foreground bg-muted px-3 text-center text-base font-bold">
                          Kuota penuh
                        </span>
                      ) : (
                        <Button asChild className="w-full">
                          <Link
                            href={`/janji-temu/daftar/${schedule.id}?tanggal=${selectedDate}`}
                            aria-label={`Buat janji temu dengan ${schedule.doctor.name} pada ${formatDateLong(selectedDate)} pukul ${schedule.startTime}`}
                          >
                            Buat Janji
                          </Link>
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      <section
        id="janji-temu-saya"
        aria-labelledby="tiket-title"
        className="mt-10 scroll-mt-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-foreground pb-3">
          <div>
            <h2
              id="tiket-title"
              className="font-display text-3xl font-bold uppercase leading-none"
            >
              Karcis Janji Temu Saya
            </h2>
            <p className="mt-2 max-w-2xl text-base text-muted-foreground">
              Hanya janji temu milik akun Anda yang tampil di sini. Anda dapat membatalkan janji
              berstatus Terdaftar.
            </p>
          </div>
          <p className="font-mono text-base font-bold">{tickets.length} janji</p>
        </div>

        {tickets.length === 0 ? (
          <div className="mt-5 border-2 border-dashed border-foreground bg-card px-5 py-8">
            <p className="font-display text-2xl font-bold uppercase">Belum ada janji temu</p>
            <p className="mt-2 max-w-xl text-base text-muted-foreground">
              Pilih jadwal praktik di atas, lalu buat janji temu. Karcis dengan nomor antrean akan
              muncul di sini.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {tickets.map((ticket) => (
              <AppointmentTicket key={ticket.id} appointment={ticket} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
