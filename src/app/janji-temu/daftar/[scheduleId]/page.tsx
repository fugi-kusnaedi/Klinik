import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { BookingForm } from "@/components/patient/booking-form";
import { Button } from "@/components/ui/button";
import {
  dateToPrismaDate,
  formatDateLong,
  getJakartaNow,
  parseDateOnly,
} from "@/lib/datetime";
import { prisma } from "@/lib/prisma";
import { getDayLabel } from "@/lib/schedule";
import { requirePatient } from "@/server/auth-guard";
import { createAppointmentAction } from "@/server/actions/appointments";

export const metadata: Metadata = {
  title: "Buat Janji Temu — Klinik",
};

function singleParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function Unavailable({
  title = "Janji temu tidak dapat dibuat",
  message,
  backHref,
}: {
  title?: string;
  message: string;
  backHref: string;
}) {
  return (
    <div className="border-2 border-foreground bg-card p-5 sm:p-6">
      <h2 className="font-display text-3xl font-bold uppercase leading-none">{title}</h2>
      <div className="mt-4">
        <FormAlert>{message}</FormAlert>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button asChild>
          <Link href={backHref}>Kembali ke Jadwal</Link>
        </Button>
      </div>
    </div>
  );
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ scheduleId: string }>;
  searchParams: Promise<{ tanggal?: string | string[] }>;
}) {
  const patientId = await requirePatient();
  const [{ scheduleId }, query] = await Promise.all([params, searchParams]);
  const parsedId = Number(scheduleId);

  if (!Number.isSafeInteger(parsedId) || parsedId <= 0) {
    notFound();
  }

  const dateParam = singleParam(query.tanggal);
  const parsedDate = dateParam ? parseDateOnly(dateParam) : null;
  const now = getJakartaNow();

  if (!dateParam || !parsedDate) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-8">
        <Link
          href="/janji-temu"
          className="inline-flex min-h-12 items-center gap-2 text-base font-bold underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          Kembali ke jadwal
        </Link>
        <header className="mt-2 border-b-2 border-foreground pb-5">
          <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
            Buat Janji Temu
          </h1>
        </header>
        <div className="mt-6">
          <Unavailable
            message="Tanggal janji temu tidak valid. Pilih tanggal kunjungan dari papan jadwal."
            backHref="/janji-temu"
          />
        </div>
      </main>
    );
  }

  const schedule = await prisma.doctorSchedule.findUnique({
    where: { id: parsedId },
    include: {
      doctor: {
        include: {
          polyclinic: { select: { name: true } },
        },
      },
    },
  });

  if (!schedule) {
    notFound();
  }

  const backDate = dateParam < now.date ? now.date : dateParam;
  const backHref = `/janji-temu?tanggal=${backDate}`;
  const prismaDate = dateToPrismaDate(dateParam);

  const [activeCount, existing] = await Promise.all([
    prisma.appointment.count({
      where: {
        scheduleId: schedule.id,
        appointmentDate: prismaDate,
        status: { not: "BATAL" },
      },
    }),
    prisma.appointment.findFirst({
      where: {
        patientId,
        scheduleId: schedule.id,
        appointmentDate: prismaDate,
        status: { not: "BATAL" },
      },
      select: { id: true, queueNumber: true },
    }),
  ]);

  const remaining = Math.max(0, schedule.quota - activeCount);

  let unavailableMessage: string | null = null;

  if (dateParam < now.date) {
    unavailableMessage = "Tanggal janji temu tidak boleh lewat dari hari ini.";
  } else if (parsedDate.dayOfWeek !== schedule.dayOfWeek) {
    unavailableMessage = `Tanggal ${formatDateLong(dateParam)} bukan hari praktik ${getDayLabel(schedule.dayOfWeek)} untuk ${schedule.doctor.name}.`;
  } else if (dateParam === now.date && schedule.endTime <= now.time) {
    unavailableMessage = "Jadwal praktik hari ini sudah selesai dan tidak dapat dipesan.";
  } else if (existing) {
    unavailableMessage =
      "Anda sudah memiliki janji temu aktif pada jadwal dan tanggal tersebut. Lihat karcis Anda di halaman janji temu.";
  } else if (remaining <= 0) {
    unavailableMessage = "Kuota jadwal ini sudah penuh untuk tanggal tersebut. Pilih tanggal atau jadwal lain.";
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <Link
        href={backHref}
        className="inline-flex min-h-12 items-center gap-2 text-base font-bold underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
        Kembali ke jadwal
      </Link>

      <header className="mt-2 border-b-2 border-foreground pb-5">
        <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
          Buat Janji Temu
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Periksa kembali jadwal sebelum mengonfirmasi. Nomor antrean dibuat otomatis saat janji
          tersimpan.
        </p>
      </header>

      <div className="mt-6">
        {unavailableMessage ? (
          <Unavailable message={unavailableMessage} backHref={backHref} />
        ) : (
          <div className="border-2 border-foreground bg-card">
            <div className="border-b-2 border-foreground bg-primary px-5 py-4 text-primary-foreground">
              <p className="font-mono text-base font-bold">{formatDateLong(dateParam)}</p>
              <p className="mt-1 font-mono text-base">{schedule.startTime}–{schedule.endTime} WIB</p>
            </div>

            <div className="p-5 sm:p-6">
              <h2 className="font-display text-3xl font-bold uppercase leading-none">
                {schedule.doctor.polyclinic.name}
              </h2>
              <p className="mt-2 text-lg font-bold">{schedule.doctor.name}</p>
              <p className="text-base text-muted-foreground">{schedule.doctor.specialization}</p>

              <dl className="mt-5 grid gap-4 border-t-2 border-foreground pt-5 sm:grid-cols-2">
                <div>
                  <dt className="font-bold">Hari praktik</dt>
                  <dd className="mt-1 text-base">{getDayLabel(schedule.dayOfWeek)}</dd>
                </div>
                <div>
                  <dt className="font-bold">Sisa kuota</dt>
                  <dd className="mt-1 font-mono text-base font-bold">
                    {remaining} dari {schedule.quota}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t-2 border-foreground pt-5">
                <p className="text-base text-muted-foreground">
                  Dengan mengonfirmasi, janji temu tercatat atas nama akun Anda. Anda dapat
                  membatalkannya selama berstatus Terdaftar.
                </p>
              </div>

              <BookingForm
                scheduleId={schedule.id}
                appointmentDate={dateParam}
                action={createAppointmentAction}
              />
            </div>
          </div>
        )}

        {existing ? (
          <div className="mt-4">
            <Button asChild variant="outline">
              <Link href="/janji-temu#janji-temu-saya">Lihat Karcis Saya</Link>
            </Button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
