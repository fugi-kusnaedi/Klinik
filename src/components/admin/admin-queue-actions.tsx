"use client";

import { useState, useTransition } from "react";
import type { AppointmentStatus } from "@prisma/client";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  callAppointmentAction,
  cancelByAdminAppointmentAction,
  completeAppointmentAction,
} from "@/server/actions/admin-appointments";

export function AdminQueueActions({
  appointmentId,
  status,
  isCalled,
}: {
  appointmentId: number;
  status: AppointmentStatus;
  isCalled: boolean;
}) {
  const [mode, setMode] = useState<"idle" | "complete" | "cancel">("idle");
  const [isPending, startTransition] = useTransition();

  if (status !== "TERDAFTAR") {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Button
          type="button"
          disabled={isPending || isCalled}
          onClick={() => {
            startTransition(async () => {
              await callAppointmentAction(appointmentId);
            });
          }}
          className="px-2"
        >
          {isPending ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" />
              Memproses...
            </>
          ) : isCalled ? (
            "Dipanggil"
          ) : (
            "Panggil"
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => setMode((m) => (m === "complete" ? "idle" : "complete"))}
          className="px-2"
        >
          Selesai
        </Button>

        <Button
          type="button"
          variant="destructive"
          disabled={isPending}
          onClick={() => setMode((m) => (m === "cancel" ? "idle" : "cancel"))}
          className="px-2"
        >
          Batal
        </Button>
      </div>

      {mode === "complete" ? (
        <form
          action={async (formData) => {
            await completeAppointmentAction(formData);
            setMode("idle");
          }}
          className="space-y-2 border-t-2 border-foreground pt-3"
        >
          <input type="hidden" name="appointmentId" value={appointmentId} />
          <label htmlFor={`complete-note-${appointmentId}`} className="block text-base font-bold">
            Catatan (opsional)
          </label>
          <Textarea
            id={`complete-note-${appointmentId}`}
            name="diagnosis"
            rows={2}
            placeholder="Catatan pemeriksaan untuk pasien"
          />
          <p className="text-base text-muted-foreground">
            Catatan ini akan dibaca oleh pasien di halaman Antrean Saya.
          </p>
          <Button type="submit" className="w-full">
            Simpan Selesai
          </Button>
        </form>
      ) : null}

      {mode === "cancel" ? (
        <form
          action={async (formData) => {
            await cancelByAdminAppointmentAction(formData);
            setMode("idle");
          }}
          className="space-y-2 border-t-2 border-foreground pt-3"
        >
          <input type="hidden" name="appointmentId" value={appointmentId} />
          <label htmlFor={`cancel-reason-${appointmentId}`} className="block text-base font-bold">
            Alasan Pembatalan
          </label>
          <Textarea
            id={`cancel-reason-${appointmentId}`}
            name="diagnosis"
            rows={2}
            required
            placeholder="Tulis alasan pembatalan"
          />
          <p className="text-base text-muted-foreground">
            Alasan ini akan dibaca oleh pasien di halaman Antrean Saya.
          </p>
          <Button type="submit" variant="destructive" className="w-full">
            Konfirmasi Batal
          </Button>
        </form>
      ) : null}
    </div>
  );
}
