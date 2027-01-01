import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((request) => {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;
  const user = request.auth?.user;

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isPatientRoute = pathname === "/janji-temu" || pathname.startsWith("/janji-temu/");

  if (isAuthPage && user) {
    const destination = user.role === "ADMIN" ? "/admin" : "/janji-temu";
    return NextResponse.redirect(new URL(destination, nextUrl));
  }

  if ((isAdminRoute || isPatientRoute) && !user) {
    const callbackUrl = `${pathname}${nextUrl.search}`;
    return NextResponse.redirect(
      new URL(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`, nextUrl),
    );
  }

  if (isAdminRoute && user?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/janji-temu", nextUrl));
  }

  if (isPatientRoute && user?.role !== "PASIEN") {
    return NextResponse.redirect(new URL("/admin", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
