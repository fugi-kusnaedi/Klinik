"use client";

import { useActionState, useState } from "react";
import { CalendarCheck, ChevronDown, LoaderCircle } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { formatDateCompact, formatDateLong } from "@/lib/datetime";
import type { AppointmentFormState } from "@/lib/validations/appointment";
import { cn } from "@/lib/utils";

type BookingAction = (
  previousState: AppointmentFormState,
  formData: FormData,
) => Promise<AppointmentFormState>;

export type ScheduleDateOption = {
  date: string;
  remaining: number;
  quota: number;
  disabledReason: "booked" | "ended" | "full" | null;
};

export type BoardSchedule = {
  id: number;
  dayOfWeek: number;
  dayLabel: string;
  startTime: string;
  endTime: string;
  dates: ScheduleDateOption[];
};

export type BoardDoctor = {
  id: number;
  name: string;
  specialization: string;
  polyclinic: { id: number; name: string };
  schedules: BoardSchedule[];
};

const disabledLabels: Record<NonNullable<ScheduleDateOption["disabledReason"]>, string> = {
  booked: "Sudah dipesan",
  ended: "Jam selesai",
  full: "Kuota penuh",
};

export function ScheduleBoard({
  doctors,
  polyclinics,
  bookAction,
}: {
  doctors: BoardDoctor[];
  polyclinics: { id: number; name: string }[];
  bookAction: BookingAction;
}) {
  const [openScheduleId, setOpenScheduleId] = useState<number | null>(null);
  const [selectedDates, setSelectedDates] = useState<Record<number, string>>({});
  const [polyclinicId, setPolyclinicId] = useState<number | null>(null);

  const visibleDoctors =
    polyclinicId === null
      ? doctors
      : doctors.filter((doctor) => doctor.polyclinic.id === polyclinicId);

  return (
    <div className="space-y-5">
      <div className="border-2 border-foreground bg-card p-4 sm:p-5">
        <label htmlFor="filter-poli" className="text-base font-bold">
          Filter poli
        </label>
        <select
          id="filter-poli"
          value={polyclinicId === null ? "" : String(polyclinicId)}
          onChange={(event) =>
            setPolyclinicId(event.target.value ? Number(event.target.value) : null)
          }
          className="mt-2 min-h-12 w-full border-2 border-foreground bg-background px-3 py-2 font-mono text-base"
        >
          <option value="">Semua poli</option>
          {polyclinics.map((polyclinic) => (
            <option key={polyclinic.id} value={polyclinic.id}>
              {polyclinic.name}
            </option>
          ))}
        </select>
        <p className="mt-2 text-base text-muted-foreground">
          {visibleDoctors.length} dokter ditampilkan
        </p>
      </div>

      {visibleDoctors.length === 0 ? (
        <div className="border-2 border-dashed border-foreground bg-card px-5 py-8">
          <p className="font-display text-2xl font-bold uppercase">
            Tidak ada jadwal pada poli ini
          </p>
          <p className="mt-2 max-w-xl text-base text-muted-foreground">
            Pilih poli lain atau tampilkan semua poli untuk melihat jadwal.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleDoctors.map((doctor) => (
        <article key={doctor.id} className="border-2 border-foreground bg-background">
          <header className="border-b-2 border-foreground bg-card px-4 py-4 sm:px-5">
            <h2 className="break-words font-display text-3xl font-bold uppercase leading-none sm:text-4xl">
              {doctor.name}
            </h2>
            <p className="mt-2 break-words text-base">{doctor.specialization}</p>
            <p className="mt-1 break-words text-base font-bold">{doctor.polyclinic.name}</p>
          </header>

          <div className="bg-board text-white">
            <ul className="divide-y-2 divide-dashed divide-[#2B4C7E]">
              {doctor.schedules.map((schedule) => {
                const open = openScheduleId === schedule.id;
                const selectedDate = selectedDates[schedule.id];

                return (
                  <li key={schedule.id}>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`schedule-dates-${schedule.id}`}
                      aria-label={`${schedule.dayLabel}, pukul ${schedule.startTime} sampai ${schedule.endTime}, ${open ? "tutup tanggal" : "pilih tanggal"} untuk ${doctor.name}`}
                      onClick={() =>
                        setOpenScheduleId((current) => (current === schedule.id ? null : schedule.id))
                      }
                      className={cn(
                        "grid min-h-24 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-4 text-left transition-all duration-100 active:scale-[0.98] active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-board-day sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:px-5",
                        open ? "bg-primary" : "hover:bg-[#173866]",
                      )}
                    >
                      <span className="font-mono text-base font-bold uppercase tracking-wider text-board-day">
                        {schedule.dayLabel}
                      </span>
                      <span className="col-start-1 row-start-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono sm:col-start-2 sm:row-start-1">
                        <span className="text-3xl font-bold leading-none sm:text-4xl">
                          {schedule.startTime}
                        </span>
                        <span className="text-lg font-bold text-[#CBD5E1]">– {schedule.endTime}</span>
                      </span>
                      <span className="col-start-2 row-span-2 row-start-1 flex items-center gap-2 justify-self-end font-mono text-base font-bold uppercase">
                        <span>{open ? "Tutup" : "Daftar"}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            "size-6 transition-transform duration-150",
                            open && "rotate-180",
                          )}
                        />
                      </span>
                    </button>

                    {open ? (
                      <div
                        id={`schedule-dates-${schedule.id}`}
                        className="border-t-2 border-dashed border-background bg-background p-4 text-foreground sm:p-5"
                      >
                        <p className="font-display text-2xl font-bold uppercase leading-none">
                          Pilih Tanggal
                        </p>
                        <div
                          role="group"
                          aria-label={`Tanggal terdekat untuk ${doctor.name} hari ${schedule.dayLabel}`}
                          className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4"
                        >
                          {schedule.dates.map((option) => {
                            const selected = selectedDate === option.date;
                            const disabledLabel = option.disabledReason
                              ? disabledLabels[option.disabledReason]
                              : null;

                            return (
                              <button
                                key={option.date}
                                type="button"
                                disabled={disabledLabel !== null}
                                aria-pressed={selected}
                                aria-label={`${formatDateLong(option.date)}, sisa kuota ${option.remaining} dari ${option.quota}${disabledLabel ? `, ${disabledLabel}` : ""}`}
                                onClick={() =>
                                  setSelectedDates((current) => ({
                                    ...current,
                                    [schedule.id]: option.date,
                                  }))
                                }
                                className={cn(
                                  "flex min-h-28 flex-col justify-between gap-2 border-2 p-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                  selected
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : disabledLabel
                                      ? "cursor-not-allowed border-foreground/40 bg-muted text-muted-foreground"
                                      : "border-foreground bg-card hover:bg-muted",
                                )}
                              >
                                <span className="break-words font-mono text-base font-bold leading-tight">
                                  {formatDateCompact(option.date)}
                                </span>
                                <span>
                                  <span className="block font-mono text-lg font-bold leading-none">
                                    Sisa {option.remaining}/{option.quota}
                                  </span>
                                  {disabledLabel ? (
                                    <span className="mt-1 block text-base font-bold">
                                      {disabledLabel}
                                    </span>
                                  ) : null}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {selectedDate ? (
                          <BookingConfirmForm
                            key={`${schedule.id}:${selectedDate}`}
                            doctor={doctor}
                            schedule={schedule}
                            appointmentDate={selectedDate}
                            action={bookAction}
                          />
                        ) : (
                          <p className="mt-3 text-base text-muted-foreground">
                            Pilih salah satu tanggal yang tersedia.
                          </p>
                        )}
                      </div>
                    ) : null}
                  </li>
                );
              })}

            </ul>
          </div>
        </article>
          ))}
        </div>
      )}
    </div>
  );
}

function BookingConfirmForm({
  doctor,
  schedule,
  appointmentDate,
  action,
}: {
  doctor: BoardDoctor;
  schedule: BoardSchedule;
  appointmentDate: string;
  action: BookingAction;
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const errorMessage =
    state.error ?? Object.values(state.fieldErrors ?? {}).flat()[0];

  return (
    <div className="mt-4 border-t-2 border-foreground pt-4">
      <p className="font-mono text-base font-bold">{formatDateLong(appointmentDate)}</p>
      <p className="mt-1 break-words text-base">
        {schedule.startTime}–{schedule.endTime} WIB · {doctor.name} · {doctor.polyclinic.name}
      </p>

      {errorMessage ? (
        <div className="mt-3">
          <FormAlert>{errorMessage}</FormAlert>
        </div>
      ) : null}

      <form action={formAction} className="mt-4">
        <input type="hidden" name="scheduleId" value={schedule.id} />
        <input type="hidden" name="appointmentDate" value={appointmentDate} />
        <Button type="submit" size="lg" disabled={isPending} aria-busy={isPending} className="w-full sm:w-auto">
          {isPending ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" />
              Menyimpan Janji…
            </>
          ) : (
            <>
              <CalendarCheck aria-hidden="true" />
              Konfirmasi Janji Temu
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
