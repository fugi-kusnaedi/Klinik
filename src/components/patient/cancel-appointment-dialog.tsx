"use client";

import { useActionState, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { LoaderCircle, X, XCircle } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import type { AppointmentFormState } from "@/lib/validations/appointment";

type CancelAction = (
  previousState: AppointmentFormState,
  formData: FormData,
) => Promise<AppointmentFormState>;

export function CancelAppointmentDialog({
  id,
  queueLabel,
  doctorName,
  polyclinicName,
  dateLabel,
  timeLabel,
  action,
}: {
  id: number;
  queueLabel: string;
  doctorName: string;
  polyclinicName: string;
  dateLabel: string;
  timeLabel: string;
  action: CancelAction;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full border-destructive px-3 text-destructive hover:bg-destructive hover:text-destructive-foreground sm:w-auto"
        >
          <XCircle aria-hidden="true" />
          Batalkan Janji
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/60" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain border-2 border-foreground bg-background p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          {open ? (
            <DialogInner
              id={id}
              queueLabel={queueLabel}
              doctorName={doctorName}
              polyclinicName={polyclinicName}
              dateLabel={dateLabel}
              timeLabel={timeLabel}
              action={action}
              onCancel={() => setOpen(false)}
            />
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DialogInner({
  id,
  queueLabel,
  doctorName,
  polyclinicName,
  dateLabel,
  timeLabel,
  action,
  onCancel,
}: {
  id: number;
  queueLabel: string;
  doctorName: string;
  polyclinicName: string;
  dateLabel: string;
  timeLabel: string;
  action: CancelAction;
  onCancel: () => void;
}) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <Dialog.Title className="pr-2 font-display text-3xl font-bold uppercase leading-none">
          Batalkan janji?
        </Dialog.Title>
        <Dialog.Close asChild>
          <button
            type="button"
            aria-label="Tutup dialog"
            className="-mr-2 -mt-2 inline-flex size-12 shrink-0 items-center justify-center border-2 border-transparent hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <X aria-hidden="true" className="size-6" />
          </button>
        </Dialog.Close>
      </div>

      <Dialog.Description className="mt-3 text-base">
        Nomor antrean{" "}
        <span className="font-mono font-bold">{queueLabel}</span> untuk{" "}
        <span className="font-bold">
          {doctorName} — {polyclinicName}
        </span>{" "}
        pada <span className="font-mono font-bold">{dateLabel}</span> pukul{" "}
        <span className="font-mono font-bold">{timeLabel} WIB</span> akan dibatalkan. Kuota kembali
        tersedia, tetapi nomor antrean ini tidak dipakai ulang.
      </Dialog.Description>

      {state.error ? (
        <div className="mt-4">
          <FormAlert>{state.error}</FormAlert>
        </div>
      ) : null}

      <form
        action={formAction}
        className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"
      >
        <input type="hidden" name="id" value={id} />
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Tidak Jadi
        </Button>
        <Button type="submit" variant="destructive" disabled={isPending} aria-busy={isPending}>
          {isPending ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" />
              Membatalkan…
            </>
          ) : (
            <>
              <XCircle aria-hidden="true" />
              Ya, Batalkan
            </>
          )}
        </Button>
      </form>
    </>
  );
}
