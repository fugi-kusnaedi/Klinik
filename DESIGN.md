# DESIGN.md — Sistem Informasi Klinik & Pendaftaran Janji Temu Dokter

## Arah Desain

**Konsep:** "loket antrean dan papan penunjuk rumah sakit".

**Kata kunci:** tenang, tegas, terbaca, fungsional, jujur.

Antarmuka mengambil bahasa visual loket pendaftaran dan papan penunjuk rumah sakit:
blok warna besar untuk penanda lokasi, garis tebal, huruf judul ringkas, serta angka
antrean yang langsung terbaca. Tidak ada dekorasi tanpa fungsi, data palsu, atau panel
penjelasan berlebihan.

## Token Warna

| Token | Nilai | Peran |
| --- | --- | --- |
| `--background` | `#F5F8FC` | Latar biru sangat muda |
| `--foreground` | `#14213D` | Teks biru gelap |
| `--card` / `--surface` | `#FFFFFF` | Bidang isian dan permukaan |
| `--primary` | `#0B5394` | Biru utama: blok identitas, tombol utama, fokus |
| `--primary-foreground` | `#FFFFFF` | Teks di atas biru utama |
| `--board` | `#0F2747` | Biru dongker untuk papan jadwal |
| `--board-day` | `#8FD3FF` | Biru muda untuk nama hari pada papan jadwal |
| Status Terdaftar | `#0B5394` | Biru utama dengan teks putih |
| Status Selesai | `#52627A` | Abu kebiruan dengan teks putih |
| Pesan Berhasil | `#E5F0FA` | Biru muda dengan teks biru dongker `#0F2747` |
| `--secondary` / `--accent` / `--muted` | `#E6EEF8` | Permukaan sekunder & latar redup |
| `--secondary-foreground` | `#14213D` | Teks di atas permukaan sekunder |
| `--muted-foreground` | `#475569` | Teks sekunder |
| `--destructive` | `#B91C1C` | Merah hanya untuk batal dan error |
| `--destructive-foreground` | `#FFFFFF` | Teks di atas merah |
| `--border` / `--input` | `#14213D` | Garis tebal |
| `--ring` | `#0B5394` | Cincin fokus |

Aturan: seluruh palet berbasis biru dan abu-abu; tanpa warna hijau, krem, dan kuning.
Merah hanya untuk batal dan error. Logo menggunakan bentuk tiket antrean biru
`#0B5394` dengan tanda plus putih `#FFFFFF` di tengah, tanpa gradien atau bayangan.

## Tipografi

- **Judul:** `Barlow Condensed`, tebal (600/700), kapital untuk judul halaman dan blok loket.
- **Isi:** `Atkinson Hyperlegible` 400/700, ukuran dasar dan minimum 16px.
- **Angka antrean, jam, tanggal:** `IBM Plex Mono`.
- Skala: 16px isi, 18px isi besar, 24px subjudul, 36–48px judul halaman,
  64–128px judul loket/blok hijau.
- Tidak memakai teks di bawah 16px.

## Bentuk dan Garis

- Radius `0–2px` (token `--radius: 2px`); sudut tegas.
- Garis tepi `2px solid #141414` untuk input, tombol sekunder, pemisah bagian.
- Tanpa `box-shadow` dan tanpa efek blur.
- Blok hijau tua dan kuning boleh besar karena berfungsi sebagai penanda lokasi/status.
- Garis sobek pada karcis antrean memakai border putus-putus, bukan gambar dekoratif.

## Tata Letak per Halaman

- **Login/Register:** satu layar terbelah. Blok hijau tua berisi judul besar
  "LOKET PENDAFTARAN"; form berada di bidang krem. Di HP blok hijau menjadi header pendek.
  Tidak ada panel penjelasan tambahan.
- **Daftar Dokter & Jadwal:** baris seperti papan keberangkatan (jam, dokter, poli,
  sisa kuota), bukan grid kartu.
- **Janji Temu:** karcis antrean dengan garis sobek dan nomor antrean sangat besar.
- **Dashboard Admin:** daftar antrean hari ini, padat dan cepat dipindai.

## Komponen dan Interaksi

- Tombol minimal 48px tinggi, teks jelas, status hover/focus/disabled/loading.
- Input minimal 48px tinggi, label selalu terlihat di atas input, border tebal.
- Error ditampilkan di dekat input terkait, memakai ikon dan teks (bukan warna saja).
- Password memiliki tombol Lihat/Tutup minimal 48px.
- Fokus keyboard memakai cincin hijau tua 2px dengan offset.
- Ikon memakai Lucide, satu gaya garis; tidak memakai emoji sebagai ikon.
- Motion minimal (transisi warna/opacity ≤ 200ms, tanpa bounce), menghormati
  `prefers-reduced-motion`.

## State dan Kualitas

- Setiap halaman menyediakan state loading, kosong, dan error yang informatif.
- Data yang ditampilkan harus data nyata dari database; tidak ada testimoni, statistik,
  atau angka palsu.
- Bahasa Indonesia, kalimat singkat, istilah konsisten.
- Tabel di HP tetap terbaca (baris bertumpuk atau gulir horizontal yang jelas).

## Pemetaan shadcn/ui

Token shadcn (`--background`, `--foreground`, `--card`, `--primary`, `--secondary`,
`--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`)
dipetakan langsung ke palet di atas di `src/app/globals.css`. Komponen shadcn di
`src/components/ui` disesuaikan: tanpa bayangan, radius kecil, garis tebal.

## Audit Slop

Lihat hasil audit pada tahap audit desain. Arah ini sengaja menghindari kartu seragam,
hero tanpa fungsi, gradien dekoratif, dan panel penjelasan yang tidak diperlukan.

## Changelog

- Tahap 2: DESIGN.md dibuat dari revisi konsep pengguna; token, tipografi, aturan
  bentuk, dan pola halaman login/register dibangun mengikuti aturan.
- Tahap 3: CRUD admin poli, dokter, dan jadwal memakai navigasi papan penunjuk
  (penanda aktif kuning), tabel berheader hijau tua yang berubah menjadi daftar
  bertumpuk di HP, form bergaris tebal, dialog konfirmasi hapus, serta state
  loading/kosong/error yang informatif. Tanpa bayangan, gradien, atau data palsu.
- Tahap 4: papan jadwal pasien bergaya papan keberangkatan (header hijau tua,
  jam dan sisa kuota dalam IBM Plex Mono, sorotan kuning untuk kuota menipis),
  karcis antrean bergaris sobek dengan nomor antrean besar, dialog pembatalan,
  halaman kelola janji temu admin dengan form status/catatan, serta penguncian
  hari/dokter pada jadwal yang sudah memiliki janji temu. Semua state loading,
  kosong, error, dan tampilan HP tetap terbaca tanpa bayangan atau gradien.
