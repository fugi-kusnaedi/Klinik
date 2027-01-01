import type { AppointmentStatus } from "@prisma/client";

import { getAppointmentStatusLabel } from "@/lib/appointment-status";
import { cn } from "@/lib/utils";

const statusStyles: Record<AppointmentStatus, string> = {
  TERDAFTAR: "border-primary bg-primary text-primary-foreground",
  SELESAI_DIPERIKSA: "border-foreground bg-secondary text-secondary-foreground",
  BATAL: "border-destructive bg-background text-destructive",
};

export function StatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center whitespace-nowrap border-2 px-2.5 py-1 text-base font-bold leading-tight",
        statusStyles[status],
        className,
      )}
    >
      {getAppointmentStatusLabel(status)}
    </span>
  );
}
