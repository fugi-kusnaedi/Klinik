"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { CalendarCheck, LoaderCircle } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { bookingSchema, type AppointmentFormState } from "@/lib/validations/appointment";
import { getFieldErrors } from "@/lib/validations/utils";

type BookingAction = (
  previousState: AppointmentFormState,
  formData: FormData,
) => Promise<AppointmentFormState>;

export function BookingForm({
  scheduleId,
  appointmentDate,
  action,
}: {
  scheduleId: number;
  appointmentDate: string;
  action: BookingAction;
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [isTransitionPending, startTransition] = useTransition();
  const [clientErrors, setClientErrors] = useState<Record<string, string[]>>({});

  const isBusy = isPending || isTransitionPending;
  const errors = { ...state.fieldErrors, ...clientErrors };
  const hasClientErrors = Object.keys(clientErrors).length > 0;
  const errorMessage = hasClientErrors
    ? undefined
    : state.error ?? errors.scheduleId?.[0] ?? errors.appointmentDate?.[0];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const parsed = bookingSchema.safeParse({
      scheduleId: String(formData.get("scheduleId") ?? ""),
      appointmentDate: String(formData.get("appointmentDate") ?? ""),
    });

    if (!parsed.success) {
      setClientErrors(getFieldErrors(parsed.error));
      return;
    }

    setClientErrors({});
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="mt-6">
      <input type="hidden" name="scheduleId" value={scheduleId} />
      <input type="hidden" name="appointmentDate" value={appointmentDate} />

      {errorMessage ? <FormAlert>{errorMessage}</FormAlert> : null}

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button asChild variant="outline">
          <Link href={`/janji-temu?tanggal=${appointmentDate}`}>Batal</Link>
        </Button>
        <Button type="submit" size="lg" disabled={isBusy} aria-busy={isBusy}>
          {isBusy ? (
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
      </div>
    </form>
  );
}
