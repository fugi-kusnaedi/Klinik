"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

import { loginAction } from "@/server/actions/auth";
import {
  getFieldErrors,
  loginSchema,
  type AuthFormState,
} from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/auth/field-error";
import { FormAlert } from "@/components/auth/form-alert";
import { PasswordInput } from "@/components/auth/password-input";

const initialState: AuthFormState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const [clientErrors, setClientErrors] = useState<Record<string, string[]>>({});

  const errors = { ...state.fieldErrors, ...clientErrors };
  const hasClientErrors = Object.keys(clientErrors).length > 0;
  const errorMessage = hasClientErrors ? undefined : state.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const parsed = loginSchema.safeParse({
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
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
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            defaultValue={state.values?.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            required
          />
          <FieldError id="login-email-error" errors={errors.email} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password">Password</Label>
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            placeholder="Masukkan password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            required
          />
          <FieldError id="login-password-error" errors={errors.password} />
        </div>

        <Button type="submit" className="w-full" disabled={isPending} aria-busy={isPending}>
          {isPending ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" />
              Memproses...
            </>
          ) : (
            "Masuk"
          )}
        </Button>
      </form>

      <p className="text-base">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="inline-flex min-h-12 items-center font-bold underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Daftar sebagai pasien
        </Link>
      </p>

      {process.env.NODE_ENV !== "production" ? (
        <div className="border-2 border-foreground bg-card p-4 text-base">
          <p className="font-bold">Akun demo</p>
          <dl className="mt-2 space-y-1">
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-bold">Admin:</dt>
              <dd className="font-mono">admin@klinik.test / admin12345</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-bold">Pasien:</dt>
              <dd className="font-mono">pasien@klinik.test / pasien12345</dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
