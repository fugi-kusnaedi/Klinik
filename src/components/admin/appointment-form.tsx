"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import type { AppointmentStatus } from "@prisma/client";
import { LoaderCircle, Save } from "lucide-react";

import { FieldError } from "@/components/auth/field-error";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { APPOINTMENT_STATUS_OPTIONS } from "@/lib/appointment-status";
import type { AdminFormState } from "@/lib/validations/admin";
import { appointmentUpdateSchema } from "@/lib/validations/appointment";
import { getFieldErrors } from "@/lib/validations/utils";

type AdminAction = (
  previousState: AdminFormState,
  formData: FormData,
) => Promise<AdminFormState>;

export function AppointmentForm({
  action,
  id,
  initialValues,
  cancelHref,
}: {
  action: AdminAction;
  id: number;
  initialValues: { status: AppointmentStatus; diagnosis: string };
  cancelHref: string;
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [clientErrors, setClientErrors] = useState<Record<string, string[]>>({});

  const errors = { ...state.fieldErrors, ...clientErrors };
  const hasClientErrors = Object.keys(clientErrors).length > 0;
  const errorMessage = hasClientErrors ? undefined : state.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const parsed = appointmentUpdateSchema.safeParse({
      status: String(formData.get("status") ?? ""),
      diagnosis: String(formData.get("diagnosis") ?? ""),
    });

    if (!parsed.success) {
      event.preventDefault();
      const fieldErrors = getFieldErrors(parsed.error);
      setClientErrors(fieldErrors);
      const firstInvalid = Object.keys(fieldErrors)[0];
      if (firstInvalid === "status") {
        document.getElementById("appointment-status")?.focus();
      } else if (firstInvalid === "diagnosis") {
        document.getElementById("appointment-diagnosis")?.focus();
      }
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
      <input type="hidden" name="id" value={id} />

      {errorMessage ? <FormAlert>{errorMessage}</FormAlert> : null}

      <div className="space-y-2">
        <Label htmlFor="appointment-status">Status janji temu</Label>
        <Select
          id="appointment-status"
          name="status"
          defaultValue={initialValues.status}
          autoComplete="off"
          aria-invalid={errors.status ? true : undefined}
          aria-describedby={errors.status ? "appointment-status-error" : undefined}
          required
        >
          {APPOINTMENT_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <FieldError id="appointment-status-error" errors={errors.status} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="appointment-diagnosis">Catatan pemeriksaan (opsional)</Label>
        <Textarea
          id="appointment-diagnosis"
          name="diagnosis"
          rows={7}
          maxLength={2000}
          autoComplete="off"
          placeholder="Contoh: keluhan membaik, tekanan darah normal…"
          defaultValue={initialValues.diagnosis}
          aria-invalid={errors.diagnosis ? true : undefined}
          aria-describedby={
            errors.diagnosis
              ? "appointment-diagnosis-error appointment-diagnosis-help"
              : "appointment-diagnosis-help"
          }
        />
        <FieldError id="appointment-diagnosis-error" errors={errors.diagnosis} />
        <p id="appointment-diagnosis-help" className="text-base text-muted-foreground">
          Catatan atau alasan ini akan dibaca oleh pasien pada halaman Antrean Saya.
        </p>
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
            <>
              <Save aria-hidden="true" />
              Simpan Perubahan
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
