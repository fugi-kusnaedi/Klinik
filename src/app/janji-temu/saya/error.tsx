"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function PatientMyAppointmentsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-4xl px-5 py-8">
      <header className="border-b-2 border-foreground pb-5">
        <h1 className="font-display text-4xl font-bold uppercase leading-none sm:text-5xl">
          Antrean gagal dimuat
        </h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground">
          Terjadi kendala saat mengambil data janji temu. Periksa koneksi database lalu coba
          lagi.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="button" onClick={reset}>
          Coba lagi
        </Button>
        <Button asChild variant="outline">
          <Link href="/janji-temu">Muat jadwal</Link>
        </Button>
      </div>
    </main>
  );
}