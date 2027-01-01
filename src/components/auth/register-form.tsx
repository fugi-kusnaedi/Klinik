"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

import { registerAction } from "@/server/actions/auth";
import {
  getFieldErrors,
  registerSchema,
  type AuthFormState,
} from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/auth/field-error";
import { FormAlert } from "@/components/auth/form-alert";
import { PasswordInput } from "@/components/auth/password-input";

const initialState: AuthFormState = {};

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);
  const [clientErrors, setClientErrors] = useState<Record<string, string[]>>({});

  const errors = { ...state.fieldErrors, ...clientErrors };
  const hasClientErrors = Object.keys(clientErrors).length > 0;
  const errorMessage = hasClientErrors ? undefined : state.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const parsed = registerSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(getFieldErrors(parsed.error));
      return;
    }

    setClientErrors({});
  }

  return (
    <div className="space-y-6">
      {errorMessage ? <FormAlert>{errorMessage}</FormAlert> : null}

      <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="register-name">Nama lengkap</Label>
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Contoh: Siti Aminah"
            defaultValue={state.values?.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            required
          />
          <FieldError id="register-name-error" errors={errors.name} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            defaultValue={state.values?.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            required
          />
          <FieldError id="register-email-error" errors={errors.email} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-password">Password</Label>
          <PasswordInput
            id="register-password"
            name="password"
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password ? "register-password-error" : "register-password-help"
            }
            required
          />
          <p id="register-password-help" className="text-base text-muted-foreground">
            Minimal 8 karakter.
          </p>
          <FieldError id="register-password-error" errors={errors.password} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-confirm-password">Konfirmasi password</Label>
          <PasswordInput
            id="register-confirm-password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Ulangi password"
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={
              errors.confirmPassword ? "register-confirm-password-error" : undefined
            }
            required
          />
          <FieldError
            id="register-confirm-password-error"
            errors={errors.confirmPassword}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isPending} aria-busy={isPending}>
          {isPending ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" />
              Memproses...
            </>
          ) : (
            "Daftar sebagai pasien"
          )}
        </Button>
      </form>

      <p className="text-base">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="inline-flex min-h-12 items-center font-bold underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
