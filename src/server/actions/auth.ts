"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";

import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  getFieldErrors,
  loginSchema,
  registerSchema,
  type AuthFormState,
} from "@/lib/validations/auth";

export async function loginAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  const emailValue = String(formData.get("email") ?? "").trim();

  if (!parsed.success) {
    return {
      fieldErrors: getFieldErrors(parsed.error),
      values: { email: emailValue },
    };
  }

  const email = parsed.data.email.toLowerCase();

  let role: "ADMIN" | "PASIEN" | null = null;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { role: true },
    });
    role = user?.role ?? null;

    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: "Email atau password salah.",
        values: { email: emailValue },
      };
    }
    throw error;
  }

  redirect(role === "ADMIN" ? "/admin" : "/janji-temu");
}

export async function registerAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const rawName = String(formData.get("name") ?? "");
  const rawEmail = String(formData.get("email") ?? "");

  const parsed = registerSchema.safeParse({
    name: rawName,
    email: rawEmail,
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });

  if (!parsed.success) {
    return {
      fieldErrors: getFieldErrors(parsed.error),
      values: { name: rawName, email: rawEmail },
    };
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return {
        fieldErrors: { email: ["Email sudah terdaftar. Silakan masuk atau gunakan email lain."] },
        values: { name: parsed.data.name, email: rawEmail },
      };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        role: "PASIEN",
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        fieldErrors: { email: ["Email sudah terdaftar. Silakan masuk atau gunakan email lain."] },
        values: { name: parsed.data.name, email: rawEmail },
      };
    }

    console.error("Gagal mendaftarkan pengguna:", error);
    return {
      error: "Pendaftaran gagal karena kendala server. Silakan coba lagi.",
      values: { name: rawName, email: rawEmail },
    };
  }

  redirect("/login?daftar=1");
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login?keluar=1" });
}
