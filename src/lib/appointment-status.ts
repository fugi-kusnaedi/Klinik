import type { AppointmentStatus } from "@prisma/client";

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  TERDAFTAR: "Terdaftar",
  SELESAI_DIPERIKSA: "Selesai Diperiksa",
  BATAL: "Batal",
};

export const APPOINTMENT_STATUS_OPTIONS: { value: AppointmentStatus; label: string }[] = [
  { value: "TERDAFTAR", label: "Terdaftar" },
  { value: "SELESAI_DIPERIKSA", label: "Selesai Diperiksa" },
  { value: "BATAL", label: "Batal" },
];

export function getAppointmentStatusLabel(status: AppointmentStatus | string) {
  if (status in APPOINTMENT_STATUS_LABELS) {
    return APPOINTMENT_STATUS_LABELS[status as AppointmentStatus];
  }
  return status;
}

export function formatQueueNumber(queueNumber: number) {
  return String(queueNumber).padStart(2, "0");
}
