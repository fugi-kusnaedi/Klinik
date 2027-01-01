"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/poli", label: "Poli" },
  { href: "/admin/dokter", label: "Dokter" },
  { href: "/admin/jadwal", label: "Jadwal" },
  { href: "/admin/janji-temu", label: "Janji Temu" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi admin" className="border-b-2 border-foreground bg-card">
      <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-1 gap-y-1 px-5 py-2">
        {items.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-12 items-center border-2 px-4 text-base font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active
                    ? "border-foreground bg-secondary text-secondary-foreground"
                    : "border-transparent text-foreground hover:bg-muted",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
