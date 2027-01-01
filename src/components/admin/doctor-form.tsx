"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

import { FieldError } from "@/components/auth/field-error";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { doctorSchema, type AdminFormState } from "@/lib/validations/admin";
import { getFieldErrors } from "@/lib/validations/utils";

type AdminAction = (
  previousState: AdminFormState,
  formData: FormData,
) => Promise<AdminFormState>;

export function DoctorForm({
  action,
  id,
  polyclinics,
  initialValues,
  submitLabel,
  cancelHref,
}: {
  action: AdminAction;
  id?: number;
  polyclinics: { id: number; name: string }[];
  initialValues?: { name: string; specialization: string; polyclinicId: number };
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
    const parsed = doctorSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      specialization: String(formData.get("specialization") ?? ""),
      polyclinicId: String(formData.get("polyclinicId") ?? ""),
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

      <div className="space-y-2">
        <Label htmlFor="doctor-name">Nama dokter</Label>
        <Input
          id="doctor-name"
          name="name"
          type="text"
          placeholder="Contoh: dr. Andi Pratama"
          defaultValue={initialValues?.name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "doctor-name-error" : undefined}
          required
        />
        <FieldError id="doctor-name-error" errors={errors.name} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="doctor-specialization">Spesialisasi</Label>
        <Input
          id="doctor-specialization"
          name="specialization"
          type="text"
          placeholder="Contoh: Dokter Umum"
          defaultValue={initialValues?.specialization}
          aria-invalid={errors.specialization ? true : undefined}
          aria-describedby={errors.specialization ? "doctor-specialization-error" : undefined}
          required
        />
        <FieldError id="doctor-specialization-error" errors={errors.specialization} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="doctor-polyclinic">Poli</Label>
        <Select
          id="doctor-polyclinic"
          name="polyclinicId"
          defaultValue={initialValues ? String(initialValues.polyclinicId) : ""}
          aria-invalid={errors.polyclinicId ? true : undefined}
          aria-describedby={errors.polyclinicId ? "doctor-polyclinic-error" : undefined}
          required
        >
          <option value="">Pilih poli</option>
          {polyclinics.map((polyclinic) => (
            <option key={polyclinic.id} value={polyclinic.id}>
              {polyclinic.name}
            </option>
          ))}
        </Select>
        <FieldError id="doctor-polyclinic-error" errors={errors.polyclinicId} />
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button asChild variant="outline">
          <Link href={cancelHref}>Batal</Link>
        </Button>
        <Button type="submit" disabled={isPending} aria-busy={isPending}>
          {isPending ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" />
              Menyimpan...
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
