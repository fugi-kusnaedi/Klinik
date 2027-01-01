const notices: Record<string, string> = {
  ditambah: "Data berhasil ditambahkan.",
  diubah: "Perubahan berhasil disimpan.",
  dihapus: "Data berhasil dihapus.",
  diperbarui: "Status dan catatan janji temu berhasil diperbarui.",
};

export function getAdminNotice(pesan?: string | string[]) {
  if (typeof pesan !== "string") {
    return null;
  }
  return notices[pesan] ?? null;
}
