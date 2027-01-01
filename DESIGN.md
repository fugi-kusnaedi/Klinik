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
| `--background` | `#F3EFE4` | Latar krem kertas |
| `--foreground` | `#141414` | Teks hitam tinta |
| `--card` / `--surface` | `#FAF7EF` | Bidang isian dan permukaan sekunder |
| `--primary` | `#14532D` | Hijau tua: blok identitas, tombol utama, fokus |
| `--primary-foreground` | `#F3EFE4` | Teks di atas hijau tua |
| `--secondary` / `--accent` | `#F2C230` | Kuning penunjuk: penanda penting dan sorotan |
| `--secondary-foreground` | `#141414` | Teks di atas kuning |
| `--muted` | `#E5DFD0` | Latar redup |
| `--muted-foreground` | `#57534A` | Teks sekunder; tetap kontras di atas krem |
| `--destructive` | `#A51D1D` | Error dan aksi berbahaya |
| `--destructive-foreground` | `#FFF9F0` | Teks di atas merah |
| `--border` / `--input` | `#141414` | Garis tebal |
| `--ring` | `#14532D` | Cincin fokus |

Aturan: satu aksen utama hijau tua, kuning hanya untuk penanda penting (bukan latar
luas), teks minimal 16px. Tidak ada gradien ungu, glassmorphism, atau bayangan.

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
