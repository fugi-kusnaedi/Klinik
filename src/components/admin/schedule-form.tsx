"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { Info, LoaderCircle } from "lucide-react";

import { FieldError } from "@/components/auth/field-error";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { DAY_OPTIONS } from "@/lib/schedule";
import { scheduleSchema, type AdminFormState } from "@/lib/validations/admin";
import { getFieldErrors } from "@/lib/validations/utils";

type AdminAction = (
  previousState: AdminFormState,
  formData: FormData,
) => Promise<AdminFormState>;

export function ScheduleForm({
  action,
  id,
  doctors,
  initialValues,
  lockDoctorAndDay = false,
  submitLabel,
  cancelHref,
}: {
  action: AdminAction;
  id?: number;
  doctors: { id: number; name: string; polyclinicName: string }[];
  lockDoctorAndDay?: boolean;
  initialValues?: {
    doctorId: number;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    quota: number;
  };
  submitLabel: string;
  cancelHref: string;
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [clientErrors, setClientErrors] = useState<Record<string, string[]>>({});

  const errors = { ...state.fieldErrors, ...clientErrors };
  const hasClientErrors = Object.keys(clientErrors).length > 0;
  const errorMessage = hasClientErrors ? undefined : state.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const parsed = scheduleSchema.safeParse({
      doctorId: String(formData.get("doctorId") ?? ""),
      dayOfWeek: String(formData.get("dayOfWeek") ?? ""),
      startTime: String(formData.get("startTime") ?? ""),
      endTime: String(formData.get("endTime") ?? ""),
      quota: String(formData.get("quota") ?? ""),
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(getFieldErrors(parsed.error));
      return;
    }

    setClientErrors({});
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 border-2 border-foreground bg-card p-5 sm:p-6"
    >
      {id ? <input type="hidden" name="id" value={id} /> : null}

      {errorMessage ? <FormAlert>{errorMessage}</FormAlert> : null}

      {lockDoctorAndDay ? (
        <div className="flex gap-3 border-2 border-foreground bg-muted p-3 text-base">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p>
            Jadwal ini sudah memiliki janji temu. Hari dan dokter dikunci; jam dan kuota masih
            dapat diubah.
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="schedule-doctor">Dokter</Label>
        {lockDoctorAndDay && initialValues ? (
          <input type="hidden" name="doctorId" value={initialValues.doctorId} />
        ) : null}
        <Select
          id="schedule-doctor"
          name="doctorId"
          defaultValue={initialValues ? String(initialValues.doctorId) : ""}
          aria-invalid={errors.doctorId ? true : undefined}
          aria-describedby={errors.doctorId ? "schedule-doctor-error" : undefined}
          disabled={lockDoctorAndDay}
          required
        >
          <option value="">Pilih dokter</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} — {doctor.polyclinicName}
            </option>
          ))}
        </Select>
        <FieldError id="schedule-doctor-error" errors={errors.doctorId} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="schedule-day">Hari praktik</Label>
        {lockDoctorAndDay && initialValues ? (
          <input type="hidden" name="dayOfWeek" value={initialValues.dayOfWeek} />
        ) : null}
        <Select
          id="schedule-day"
          name="dayOfWeek"
          defaultValue={initialValues ? String(initialValues.dayOfWeek) : ""}
          aria-invalid={errors.dayOfWeek ? true : undefined}
          aria-describedby={errors.dayOfWeek ? "schedule-day-error" : undefined}
          disabled={lockDoctorAndDay}
          required
        >
          <option value="">Pilih hari</option>
          {DAY_OPTIONS.map((day) => (
            <option key={day.value} value={day.value}>
              {day.label}
            </option>
          ))}
        </Select>
        <FieldError id="schedule-day-error" errors={errors.dayOfWeek} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="schedule-start">Jam mulai</Label>
          <Input
            id="schedule-start"
            name="startTime"
            type="time"
            defaultValue={initialValues?.startTime}
            aria-invalid={errors.startTime ? true : undefined}
            aria-describedby={errors.startTime ? "schedule-start-error" : undefined}
            required
          />
          <FieldError id="schedule-start-error" errors={errors.startTime} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="schedule-end">Jam selesai</Label>
          <Input
            id="schedule-end"
            name="endTime"
            type="time"
            defaultValue={initialValues?.endTime}
            aria-invalid={errors.endTime ? true : undefined}
            aria-describedby={errors.endTime ? "schedule-end-error" : undefined}
            required
          />
          <FieldError id="schedule-end-error" errors={errors.endTime} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="schedule-quota">Kuota pasien</Label>
        <Input
          id="schedule-quota"
          name="quota"
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          placeholder="Contoh: 20"
          defaultValue={initialValues?.quota}
          aria-invalid={errors.quota ? true : undefined}
          aria-describedby={errors.quota ? "schedule-quota-error" : "schedule-quota-help"}
          required
        />
        <p id="schedule-quota-help" className="text-base text-muted-foreground">
          Minimal 1 pasien per jadwal.
        </p>
        <FieldError id="schedule-quota-error" errors={errors.quota} />
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button asChild variant="outline">
          <Link href={cancelHref}>Batal</Link>
        </Button>
        <Button type="submit" disabled={isPending} aria-busy={isPending}>
          {isPending ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" />
              Menyimpan…
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
