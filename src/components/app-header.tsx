import Link from "next/link";
import { LogOut } from "lucide-react";

import { ClinicLogo } from "@/components/clinic-logo";
import { Button } from "@/components/ui/button";
import { formatDateLong, getJakartaNow } from "@/lib/datetime";
import { logoutAction } from "@/server/actions/auth";

export function AppHeader({
  userName,
  homeHref,
}: {
  userName: string;
  roleLabel?: string;
  homeHref: string;
}) {
  const today = getJakartaNow();

  return (
    <header className="w-full bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <Link
            href={homeHref}
            className="inline-flex min-h-12 items-center gap-2.5 font-display text-3xl font-bold uppercase tracking-wide text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          >
            <ClinicLogo className="size-8 shrink-0" />
            KLINIK
          </Link>

          <form action={logoutAction}>
            <Button
              type="submit"
              variant="outline"
              className="border-white bg-transparent px-4 text-white hover:bg-[#083F70] hover:text-white"
            >
              <LogOut aria-hidden="true" />
              Keluar
            </Button>
          </form>
        </div>

        <p className="mt-2 text-base text-[#E5F0FA]">
          <span className="font-bold text-white">{userName}</span>
          {" · "}
          <span>{formatDateLong(today.date)} WIB</span>
        </p>
      </div>
    </header>
  );
}
