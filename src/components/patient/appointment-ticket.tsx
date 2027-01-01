import type { AppointmentStatus } from "@prisma/client";
import { CalendarDays, Clock } from "lucide-react";

import { StatusBadge } from "@/components/appointments/status-badge";
import { ClinicLogo } from "@/components/clinic-logo";
import { CancelAppointmentDialog } from "@/components/patient/cancel-appointment-dialog";
import { PrintTicketButton } from "@/components/patient/print-ticket-button";
import { formatQueueNumber, getAppointmentStatusLabel } from "@/lib/appointment-status";
import { formatDateLong } from "@/lib/datetime";
import { cancelAppointmentAction } from "@/server/actions/appointments";

export type AppointmentTicketData = {
  id: number;
  queueNumber: number;
  appointmentDate: string;
  status: AppointmentStatus;
  diagnosis: string | null;
  doctor: {
    name: string;
    specialization: string;
    polyclinic: {
      name: string;
    };
  };
  schedule: {
    startTime: string;
    endTime: string;
  };
};

export type TodayQueueInfo = {
  calledQueueNumber: number | null;
  aheadCount: number;
  isCalled: boolean;
};

function getTicketNote(status: AppointmentStatus) {
  if (status === "BATAL") {
    return "Janji temu dibatalkan. Kuota jadwal telah dikembalikan.";
  }
  if (status === "SELESAI_DIPERIKSA") {
    return "Pemeriksaan selesai. Simpan antrean ini sebagai riwayat kunjungan.";
  }
  return "Tunjukkan antrean ini saat datang ke loket pendaftaran.";
}

export function AppointmentTicket({
  appointment,
  todayQueueInfo,
  justCreated = false,
}: {
  appointment: AppointmentTicketData;
  todayQueueInfo?: TodayQueueInfo;
  justCreated?: boolean;
}) {
  const queueLabel = formatQueueNumber(appointment.queueNumber);
  const dateLabel = formatDateLong(appointment.appointmentDate);
  const timeLabel = `${appointment.schedule.startTime}–${appointment.schedule.endTime}`;
  const polyclinicName = appointment.doctor.polyclinic.name;

  return (
    <article
      aria-label={`Antrean nomor ${queueLabel} untuk ${appointment.doctor.name} di ${polyclinicName}`}
      className={`border-2 border-foreground bg-card [print-color-adjust:exact]${justCreated ? " animate-ticket-print" : ""}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-foreground bg-board px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <ClinicLogo className="size-8 shrink-0" />
          <div>
            <p className="font-display text-2xl font-bold uppercase leading-none tracking-wide">
              KLINIK
            </p>
            <p className="text-base text-[#8FD3FF]">Sistem Antrean Pasien</p>
          </div>
        </div>
        <StatusBadge status={appointment.status} />
      </header>

      {todayQueueInfo?.isCalled && appointment.status === "TERDAFTAR" ? (
        <div className="border-b-2 border-foreground bg-primary px-5 py-3 text-primary-foreground">
          <p className="font-display text-2xl font-bold uppercase tracking-wide">
            Giliran Anda — Silakan menuju loket / ruang periksa
          </p>
        </div>
      ) : null}

      <div className="grid md:grid-cols-[1fr_14rem]">
        <div className="p-5 sm:p-6">
          <div className="space-y-3 border-b-2 border-foreground pb-4">
            <div>
              <p className="font-mono text-base font-bold uppercase text-muted-foreground">POLI</p>
              <h3 className="font-display text-3xl font-bold uppercase leading-none">
                {polyclinicName}
              </h3>
            </div>
            <div>
              <p className="font-mono text-base font-bold uppercase text-muted-foreground">
                DOKTER
              </p>
              <p className="text-xl font-bold">{appointment.doctor.name}</p>
            </div>
          </div>

          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <div className="flex items-center gap-2 font-mono text-base font-bold">
              <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-primary" />
              <dt className="sr-only">Tanggal</dt>
              <dd>{dateLabel}</dd>
            </div>
            <div className="flex items-center gap-2 font-mono text-base font-bold">
              <Clock aria-hidden="true" className="size-5 shrink-0 text-primary" />
              <dt className="sr-only">Jam praktik</dt>
              <dd>{timeLabel} WIB</dd>
            </div>
          </dl>

          {todayQueueInfo && appointment.status === "TERDAFTAR" ? (
            <dl className="mt-4 grid grid-cols-1 gap-3 border-t-2 border-foreground pt-4 sm:grid-cols-3">
              <div>
                <dt className="text-base text-muted-foreground">Nomor saya</dt>
                <dd className="font-mono text-xl font-bold">#{queueLabel}</dd>
              </div>
              <div>
                <dt className="text-base text-muted-foreground">Sedang dipanggil</dt>
                <dd className="font-mono text-xl font-bold">
                  {todayQueueInfo.calledQueueNumber
                    ? `#${formatQueueNumber(todayQueueInfo.calledQueueNumber)}`
                    : "Belum ada"}
                </dd>
              </div>
              <div>
                <dt className="text-base text-muted-foreground">Antrean di depan</dt>
                <dd className="font-mono text-xl font-bold">{todayQueueInfo.aheadCount} orang</dd>
              </div>
            </dl>
          ) : null}

          {appointment.diagnosis ? (
            <div className="mt-4 border-t-2 border-foreground pt-4">
              <p className="font-bold">
                {appointment.status === "BATAL" ? "Alasan Pembatalan" : "Catatan Pemeriksaan"}
              </p>
              <p className="mt-1 whitespace-pre-line break-words text-base">{appointment.diagnosis}</p>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col items-center justify-center border-t-2 border-foreground bg-[#E5F0FA] p-5 text-center text-[#0F2747] md:border-l-2 md:border-t-0">
          <p className="font-display text-xl font-bold uppercase">Nomor Antrean</p>
          <p className="mt-1 font-mono text-7xl font-bold leading-none sm:text-8xl">
            {queueLabel}
          </p>
          <p className="mt-2 text-base font-bold">{polyclinicName}</p>
        </div>
      </div>

      <div className="relative flex items-center" aria-hidden="true">
        <span className="absolute -left-3 size-6 rounded-full border-2 border-foreground bg-background" />
        <div className="w-full border-t-2 border-dashed border-foreground" />
        <span className="absolute -right-3 size-6 rounded-full border-2 border-foreground bg-background" />
      </div>

      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base text-muted-foreground">{getTicketNote(appointment.status)}</p>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <PrintTicketButton
            ticket={{
              appointmentDate: appointment.appointmentDate,
              queueLabel,
              polyclinicName,
              doctorName: appointment.doctor.name,
              dateLabel,
              timeLabel,
              statusLabel: getAppointmentStatusLabel(appointment.status),
              status: appointment.status,
              diagnosis: appointment.diagnosis,
              note: getTicketNote(appointment.status),
            }}
          />
          {appointment.status === "TERDAFTAR" ? (
            <CancelAppointmentDialog
              id={appointment.id}
              queueLabel={queueLabel}
              doctorName={appointment.doctor.name}
              polyclinicName={polyclinicName}
              dateLabel={dateLabel}
              timeLabel={timeLabel}
              action={cancelAppointmentAction}
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}
