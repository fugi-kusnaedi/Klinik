import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function AdminFormPage({
  title,
  description,
  backHref,
  backLabel,
  children,
}: {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <Link
        href={backHref}
        className="inline-flex min-h-12 items-center gap-2 text-base font-bold underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
        {backLabel}
      </Link>

      <header className="mt-2 border-b-2 border-foreground pb-5">
        <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">{title}</h1>
        <p className="mt-2 text-base text-muted-foreground">{description}</p>
      </header>

      <div className="mt-6">{children}</div>
    </main>
  );
}
