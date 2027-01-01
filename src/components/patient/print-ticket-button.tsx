"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";

export type TicketImagePayload = {
  appointmentDate: string;
  queueLabel: string;
  polyclinicName: string;
  doctorName: string;
  dateLabel: string;
  timeLabel: string;
  statusLabel: string;
  status: "TERDAFTAR" | "SELESAI_DIPERIKSA" | "BATAL";
  diagnosis: string | null;
  note: string;
};

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let currentY = y;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export function PrintTicketButton({ ticket }: { ticket: TicketImagePayload }) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      const scale = 2;
      const width = 760;
      const hasDiagnosis = Boolean(ticket.diagnosis);
      const height = hasDiagnosis ? 520 : 440;

      const canvas = document.createElement("canvas");
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.scale(scale, scale);

      // Card background
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);

      // Outer border
      ctx.strokeStyle = "#14213D";
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, width - 3, height - 3);

      // Header (#0F2747)
      ctx.fillStyle = "#0F2747";
      ctx.fillRect(3, 3, width - 6, 84);

      // Logo ticket + plus
      ctx.fillStyle = "#0B5394";
      ctx.fillRect(24, 23, 40, 44);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 23, 40, 44);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(42, 33, 4, 24);
      ctx.fillRect(32, 43, 24, 4);

      // Header text
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText("KLINIK", 78, 46);
      ctx.fillStyle = "#8FD3FF";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("Sistem Antrean Pasien", 78, 69);

      // Status badge
      const statusColors: Record<TicketImagePayload["status"], { bg: string; text: string; border: string }> = {
        TERDAFTAR: { bg: "#0B5394", text: "#FFFFFF", border: "#FFFFFF" },
        SELESAI_DIPERIKSA: { bg: "#52627A", text: "#FFFFFF", border: "#FFFFFF" },
        BATAL: { bg: "#FFFFFF", text: "#B91C1C", border: "#B91C1C" },
      };
      const badge = statusColors[ticket.status];
      ctx.font = "bold 15px sans-serif";
      const badgeTextWidth = ctx.measureText(ticket.statusLabel).width;
      const badgeW = badgeTextWidth + 24;
      const badgeX = width - badgeW - 24;
      ctx.fillStyle = badge.bg;
      ctx.fillRect(badgeX, 28, badgeW, 34);
      ctx.strokeStyle = badge.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(badgeX, 28, badgeW, 34);
      ctx.fillStyle = badge.text;
      ctx.fillText(ticket.statusLabel, badgeX + 12, 50);

      // Header bottom border
      ctx.strokeStyle = "#14213D";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 87);
      ctx.lineTo(width, 87);
      ctx.stroke();

      // Right queue number panel (#E5F0FA)
      const rightX = width - 220;
      const tearY = height - 74;
      ctx.fillStyle = "#E5F0FA";
      ctx.fillRect(rightX, 88, 217, tearY - 88);
      ctx.strokeStyle = "#14213D";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rightX, 87);
      ctx.lineTo(rightX, tearY);
      ctx.stroke();

      ctx.fillStyle = "#0F2747";
      ctx.textAlign = "center";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText("NOMOR ANTREAN", rightX + 108, 155);
      ctx.font = "bold 76px monospace";
      ctx.fillText(ticket.queueLabel, rightX + 108, 240);
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(ticket.polyclinicName, rightX + 108, 275);
      ctx.textAlign = "left";

      // Body left
      ctx.fillStyle = "#475569";
      ctx.font = "bold 14px monospace";
      ctx.fillText("POLI", 24, 120);
      ctx.fillStyle = "#14213D";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(ticket.polyclinicName.toUpperCase(), 24, 152);

      ctx.fillStyle = "#475569";
      ctx.font = "bold 14px monospace";
      ctx.fillText("DOKTER", 24, 186);
      ctx.fillStyle = "#14213D";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(ticket.doctorName, 24, 214);

      // Divider
      ctx.strokeStyle = "#14213D";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, 232);
      ctx.lineTo(rightX - 24, 232);
      ctx.stroke();

      // Date & time
      ctx.fillStyle = "#14213D";
      ctx.font = "bold 16px monospace";
      ctx.fillText(`${ticket.dateLabel}  |  ${ticket.timeLabel} WIB`, 24, 264);

      // Diagnosis / reason
      if (ticket.diagnosis) {
        ctx.fillStyle = "#14213D";
        ctx.font = "bold 15px sans-serif";
        ctx.fillText(
          ticket.status === "BATAL" ? "Alasan Pembatalan:" : "Catatan Pemeriksaan:",
          24,
          304,
        );
        ctx.font = "15px sans-serif";
        drawWrappedText(ctx, ticket.diagnosis, 24, 328, rightX - 48, 22);
      }

      // Tear-off dashed line + notches
      ctx.strokeStyle = "#14213D";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(14, tearY);
      ctx.lineTo(width - 14, tearY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Left & right semicircle notches
      ctx.fillStyle = "#F5F8FC";
      ctx.beginPath();
      ctx.arc(0, tearY, 12, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(width, tearY, 12, Math.PI / 2, -Math.PI / 2);
      ctx.fill();
      ctx.stroke();

      // Footer note
      ctx.fillStyle = "#475569";
      ctx.font = "16px sans-serif";
      ctx.fillText(ticket.note, 24, tearY + 42);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) return;

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `antrean-${ticket.appointmentDate}-${ticket.queueLabel}.png`;
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="default"
      disabled={downloading}
      onClick={handleDownload}
      className="print:hidden"
    >
      <Download aria-hidden="true" />
      {downloading ? "Menyimpan..." : "Simpan Bukti Antrean"}
    </Button>
  );
}
