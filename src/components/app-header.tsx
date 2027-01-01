import Link from "next/link";
import { LogOut } from "lucide-react";

import { logoutAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";

export function AppHeader({
  userName,
  roleLabel,
  homeHref,
}: {
  userName: string;
  roleLabel: string;
  homeHref: string;
}) {
  return (
    <header className="border-b-2 border-foreground bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={homeHref}
          className="inline-flex min-h-12 items-center gap-3 font-display text-2xl font-bold uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Klinik
          <span aria-hidden="true" className="inline-block size-3 bg-secondary" />
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-base">
            <span className="font-bold">{userName}</span>
            <span className="text-muted-foreground"> — {roleLabel}</span>
          </p>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" className="px-4">
              <LogOut aria-hidden="true" />
              Keluar
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
