import type { AppointmentStatus } from "@prisma/client";

import { StatusBadge } from "@/components/appointments/status-badge";
import { CancelAppointmentDialog } from "@/components/patient/cancel-appointment-dialog";
import { formatQueueNumber } from "@/lib/appointment-status";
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
    polyclinic: { name: string };
  };
  schedule: {
    startTime: string;
    endTime: string;
  };
};

function getTicketNote(status: AppointmentStatus) {
  if (status === "BATAL") {
    return "Janji temu dibatalkan. Nomor antrean ini tidak dipakai ulang.";
  }
  if (status === "SELESAI_DIPERIKSA") {
    return "Pemeriksaan selesai. Simpan karcis ini sebagai riwayat kunjungan.";
  }
  return "Tunjukkan karcis ini saat datang ke loket pendaftaran.";
}

export function AppointmentTicket({ appointment }: { appointment: AppointmentTicketData }) {
  const queueLabel = formatQueueNumber(appointment.queueNumber);
  const dateLabel = formatDateLong(appointment.appointmentDate);
  const timeLabel = `${appointment.schedule.startTime}–${appointment.schedule.endTime}`;
  const polyclinicName = appointment.doctor.polyclinic.name;

  return (
    <article
      aria-label={`Karcis antrean nomor ${queueLabel} untuk ${appointment.doctor.name} di ${polyclinicName}`}
      className="border-2 border-foreground bg-card"
    >
      <div className="grid md:grid-cols-[1fr_13rem]">
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-base font-bold">
                {dateLabel}
              </p>
              <h3 className="mt-2 font-display text-3xl font-bold uppercase leading-none">
                {polyclinicName}
              </h3>
              <p className="mt-2 text-lg font-bold">{appointment.doctor.name}</p>
              <p className="text-base text-muted-foreground">
                {appointment.doctor.specialization}
              </p>
            </div>
            <StatusBadge status={appointment.status} />
          </div>

          <dl className="mt-5">
            <div>
              <dt className="font-bold">Jam praktik</dt>
              <dd className="mt-1 font-mono text-base font-bold">{timeLabel} WIB</dd>
            </div>
          </dl>

          {appointment.diagnosis ? (
            <div className="mt-5 border-t-2 border-foreground pt-4">
              <p className="font-bold">Catatan pemeriksaan</p>
              <p className="mt-1 whitespace-pre-line break-words text-base">{appointment.diagnosis}</p>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col items-center justify-center border-t-2 border-dashed border-foreground bg-background p-5 text-center md:border-l-2 md:border-t-0">
          <p className="font-display text-xl font-bold uppercase">Nomor Antrean</p>
          <p className="mt-1 font-mono text-7xl font-bold leading-none sm:text-8xl">
            {queueLabel}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t-2 border-dashed border-foreground px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base text-muted-foreground">{getTicketNote(appointment.status)}</p>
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
    </article>
  );
}
