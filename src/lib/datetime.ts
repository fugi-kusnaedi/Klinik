export const JAKARTA_TIME_ZONE = "Asia/Jakarta";

const jakartaDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: JAKARTA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const jakartaTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: JAKARTA_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const longDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const compactDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export type DateOnlyParts = {
  year: number;
  month: number;
  day: number;
  dayOfWeek: number;
};

export type JakartaNow = {
  date: string;
  time: string;
  dayOfWeek: number;
};

function partsToRecord(parts: Intl.DateTimeFormatPart[]) {
  const record: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      record[part.type] = part.value;
    }
  }
  return record;
}

export function parseDateOnly(value: string): DateOnlyParts | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  const jsDay = date.getUTCDay();

  return {
    year,
    month,
    day,
    dayOfWeek: jsDay === 0 ? 7 : jsDay,
  };
}

export function getJakartaNow(now = new Date()): JakartaNow {
  const dateParts = partsToRecord(jakartaDateFormatter.formatToParts(now));
  const timeParts = partsToRecord(jakartaTimeFormatter.formatToParts(now));
  const date = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
  const time = `${timeParts.hour}:${timeParts.minute}`;
  const parsed = parseDateOnly(date);

  return {
    date,
    time,
    dayOfWeek: parsed?.dayOfWeek ?? 1,
  };
}

export function formatDateLong(date: string) {
  const parsed = parseDateOnly(date);
  if (!parsed) {
    return date;
  }
  return longDateFormatter.format(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)));
}

export function formatDateCompact(date: string) {
  const parsed = parseDateOnly(date);
  if (!parsed) {
    return date;
  }
  return compactDateFormatter.format(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)));
}

export function dateToPrismaDate(date: string) {
  const parsed = parseDateOnly(date);
  if (!parsed) {
    throw new Error(`Tanggal tidak valid: ${date}`);
  }
  return new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
}

export function dateFromPrismaDate(value: Date) {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
