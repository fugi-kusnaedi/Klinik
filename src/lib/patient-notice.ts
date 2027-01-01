const notices: Record<string, string> = {
  dibuat: "Janji temu berhasil dibuat. Simpan nomor antrean pada karcis Anda.",
  dibatalkan:
    "Janji temu berhasil dibatalkan. Kuota kembali tersedia dan nomor antrean lama tidak dipakai ulang.",
};

export function getPatientNotice(pesan?: string | string[]) {
  if (typeof pesan !== "string") {
    return null;
  }
  return notices[pesan] ?? null;
}
