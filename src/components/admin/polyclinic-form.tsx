"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

import { FieldError } from "@/components/auth/field-error";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { polyclinicSchema, type AdminFormState } from "@/lib/validations/admin";
import { getFieldErrors } from "@/lib/validations/utils";

type AdminAction = (
  previousState: AdminFormState,
  formData: FormData,
) => Promise<AdminFormState>;

export function PolyclinicForm({
  action,
  id,
  initialValues,
  submitLabel,
  cancelHref,
}: {
  action: AdminAction;
  id?: number;
  initialValues?: { name: string; description: string };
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
    const parsed = polyclinicSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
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
        <Label htmlFor="polyclinic-name">Nama poli</Label>
        <Input
          id="polyclinic-name"
          name="name"
          type="text"
          placeholder="Contoh: Poli Umum"
          defaultValue={initialValues?.name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "polyclinic-name-error" : undefined}
          required
        />
        <FieldError id="polyclinic-name-error" errors={errors.name} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="polyclinic-description">Deskripsi (opsional)</Label>
        <Textarea
          id="polyclinic-description"
          name="description"
          placeholder="Pelayanan yang diberikan poli ini"
          defaultValue={initialValues?.description}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={
            errors.description ? "polyclinic-description-error" : "polyclinic-description-help"
          }
        />
        <p id="polyclinic-description-help" className="text-base text-muted-foreground">
          Maksimal 255 karakter.
        </p>
        <FieldError id="polyclinic-description-error" errors={errors.description} />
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
