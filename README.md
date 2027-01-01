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

## Akun Demo

| Peran | Email | Password |
| --- | --- | --- |
| Admin Klinik | `admin@klinik.test` | `admin12345` |
| Pasien | `pasien@klinik.test` | `pasien12345` |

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

## Aturan Bisnis Utama

- Nama poli unik dan setiap dokter wajib terdaftar pada satu poli.
- Jam selesai jadwal harus setelah jam mulai, kuota minimal 1, dan jadwal satu
  dokter tidak boleh bentrok pada hari yang sama.
- Poli yang masih digunakan dokter, dokter yang masih memiliki jadwal atau janji
  temu, dan jadwal yang masih memiliki janji temu tidak dapat dihapus.
- Tanggal janji temu tidak boleh lewat dan harus sesuai hari praktik dokter.
- Kuota dihitung dari janji berstatus `TERDAFTAR` dan `SELESAI_DIPERIKSA`.
- Janji `BATAL` tidak mengurangi kuota, tetapi nomor urutnya tidak dipakai ulang.
- Nomor urut dibuat per dokter per tanggal di dalam transaksi dengan row lock.
- Pasien tidak boleh memiliki dua janji aktif pada jadwal dan tanggal yang sama.
- Data yang sudah dipakai janji temu tidak dapat dihapus (foreign key `RESTRICT`).

## Panduan Deployment

Akan dilengkapi pada tahap akhir.
