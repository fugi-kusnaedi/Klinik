# Sistem Informasi Klinik & Pendaftaran Janji Temu Dokter

Aplikasi web untuk mengelola poli, dokter, jadwal praktik, dan pendaftaran janji temu pasien.
Dibangun dengan Next.js App Router, TypeScript, Prisma, MySQL, NextAuth, Tailwind CSS, dan Zod.

## Peran Pengguna

- **Admin Klinik**: mengelola poli, dokter, jadwal praktik, dan status janji temu.
- **Pasien**: melihat dokter dan jadwal, membuat janji temu, melihat riwayat, serta membatalkan janji.

## Kebutuhan

- Node.js 20 atau lebih baru
- MySQL (Laragon/XAMPP) atau server MySQL/MariaDB lain

Koneksi Prisma memakai driver adapter `@prisma/adapter-mariadb` dengan
`engineType = "client"` agar dapat berjalan stabil di MySQL/MariaDB tanpa
bergantung pada binary query engine Prisma.

## Instalasi Lokal

1. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DATABASE_URL` dan `AUTH_SECRET`.
2. Buat database kosong bernama `klinik_app` di MySQL.
3. Pasang dependensi, jalankan migration, lalu isi data awal:

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Buka http://localhost:3000.

Di Termux, gunakan `npm run dev:termux` (menjalankan `next dev --webpack`) agar
kompilasi stabil. Di laptop/Windows cukup memakai `npm run dev` seperti biasa.

## Akun Awal (Seeder)

Password akun seeder diatur melalui environment variable `SEED_ADMIN_PASSWORD` dan
`SEED_PATIENT_PASSWORD` sebelum menjalankan `npx prisma db seed`.

| Peran | Email |
| --- | --- |
| Admin Klinik | `admin@klinik.test` |
| Pasien | `pasien@klinik.test` |

## Struktur Folder

```
prisma/
  schema.prisma        Definisi tabel dan relasi
  migrations/          Riwayat migration database
  seed.ts              Data awal poli, dokter, jadwal, dan akun demo
src/
  app/                 Halaman (App Router)
  components/          Komponen UI
  lib/                 Koneksi database, validasi, dan helper
```

## Fitur Tahap 4: Janji Temu

- **Pasien** (`/janji-temu`): memilih tanggal kunjungan, melihat jadwal praktik
  bergaya papan keberangkatan (jam, dokter, poli, sisa kuota), lalu membuat
  janji temu lewat halaman konfirmasi (`/janji-temu/daftar/[scheduleId]`).
- Janji temu tampil sebagai karcis antrean dengan nomor antrean besar dan garis
  sobek putus-putus. Pasien hanya melihat dan membatalkan janji miliknya.
- **Admin** (`/admin/janji-temu`): melihat seluruh janji temu, mengubah status
  (`TERDAFTAR`, `SELESAI_DIPERIKSA`, `BATAL`), dan mengisi catatan pemeriksaan.
- Dialog konfirmasi pembatalan menjelaskan bahwa kuota kembali tersedia, tetapi
  nomor antrean lama tidak dipakai ulang.

## Aturan Bisnis Utama

- Nama poli unik dan setiap dokter wajib terdaftar pada satu poli.
- Jam selesai jadwal harus setelah jam mulai, kuota minimal 1, dan jadwal satu
  dokter tidak boleh bentrok pada hari yang sama.
- Poli yang masih digunakan dokter, dokter yang masih memiliki jadwal atau janji
  temu, dan jadwal yang masih memiliki janji temu tidak dapat dihapus.
- Tanggal janji temu tidak boleh lewat dan harus sesuai hari praktik dokter.
  Perhitungan tanggal dan jam mengikuti zona waktu `Asia/Jakarta` (WIB).
- Jadwal hari ini yang jam selesainya sudah lewat tidak dapat dipesan.
- Kuota dihitung dari janji berstatus `TERDAFTAR` dan `SELESAI_DIPERIKSA`.
- Janji `BATAL` tidak mengurangi kuota, tetapi nomor urutnya tidak dipakai ulang.
- Nomor urut dibuat per dokter per tanggal di dalam satu transaksi database
  dengan row lock pada data dokter (`SELECT ... FOR UPDATE`), sehingga pemesanan
  serentak pada kuota tersisa satu hanya meloloskan satu janji.
- Pasien tidak boleh memiliki dua janji aktif pada jadwal dan tanggal yang sama.
- Pasien hanya dapat membatalkan janji miliknya yang berstatus `TERDAFTAR`;
  janji `SELESAI_DIPERIKSA` tidak dapat dibatalkan pasien.
- Admin dapat mengaktifkan kembali janji `BATAL`, tetapi tetap diperiksa kuota
  dan duplikasi janji aktif pasien pada jadwal dan tanggal tersebut.
- Jadwal yang sudah memiliki janji temu (termasuk berstatus `BATAL`) tidak boleh
  diubah hari praktik atau dokternya; jam dan kuota masih dapat disesuaikan.
- Data yang sudah dipakai janji temu tidak dapat dihapus (foreign key `RESTRICT`).

## Panduan Deployment

Akan dilengkapi pada tahap akhir.
