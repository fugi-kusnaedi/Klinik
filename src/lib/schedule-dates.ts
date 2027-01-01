import { parseDateOnly } from "@/lib/datetime";

export function getNextScheduleDates(dayOfWeek: number, fromDate: string, count = 4) {
  const base = parseDateOnly(fromDate);
  if (!base) {
    return [];
  }

  const daysUntil = (dayOfWeek - base.dayOfWeek + 7) % 7;

  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(base.year, base.month - 1, base.day + daysUntil + index * 7));
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  });
}
