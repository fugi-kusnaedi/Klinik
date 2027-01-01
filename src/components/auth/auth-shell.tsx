import type { ReactNode } from "react";

import { ClinicLogo } from "@/components/clinic-logo";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[minmax(320px,42%)_1fr]">
      <aside className="flex flex-col justify-between gap-6 bg-primary px-6 py-6 text-primary-foreground lg:min-h-screen lg:px-14 lg:py-12">
        <p className="flex items-center gap-2.5 font-display text-2xl font-bold uppercase tracking-wide">
          <ClinicLogo className="size-7 shrink-0" />
          Klinik
        </p>
        <div>
          <h1 className="font-display text-[2.75rem] font-bold uppercase leading-[0.9] tracking-tight sm:text-6xl lg:text-[clamp(4rem,6vw,7rem)]">
            <span className="block">Loket</span>
            <span className="block">Pendaftaran</span>
          </h1>
          <p className="mt-6 hidden max-w-sm border-t-2 border-secondary pt-4 text-base leading-snug lg:block">
            Sistem Informasi Klinik &amp; Pendaftaran Janji Temu Dokter
          </p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-16 lg:py-16">
        <div className="w-full max-w-[440px]">
          <header className="mb-8 border-b-2 border-foreground pb-5">
            <h2 className="font-display text-4xl font-bold uppercase leading-none sm:text-5xl">
              {title}
            </h2>
            <p className="mt-3 text-base text-muted-foreground">{description}</p>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
