import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const rawAdminPassword = process.env.SEED_ADMIN_PASSWORD;
  const rawPatientPassword = process.env.SEED_PATIENT_PASSWORD;

  if (!rawAdminPassword || !rawPatientPassword) {
    throw new Error("SEED_ADMIN_PASSWORD dan SEED_PATIENT_PASSWORD wajib diatur di environment.");
  }

  const adminPassword = await bcrypt.hash(rawAdminPassword, 10);
  const patientPassword = await bcrypt.hash(rawPatientPassword, 10);

  await prisma.user.upsert({
    where: { email: "admin@klinik.test" },
    update: {},
    create: {
      name: "Admin Klinik",
      email: "admin@klinik.test",
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "pasien@klinik.test" },
    update: {},
    create: {
      name: "Siti Pasien",
      email: "pasien@klinik.test",
      passwordHash: patientPassword,
      role: Role.PASIEN,
    },
  });

  const polyclinics = [
    { name: "Poli Umum", description: "Pemeriksaan umum dan konsultasi keluhan ringan." },
    { name: "Poli Gigi", description: "Pemeriksaan dan perawatan gigi." },
    { name: "Poli Anak", description: "Pemeriksaan kesehatan anak." },
    { name: "Poli Kandungan", description: "Konsultasi kesehatan ibu dan kandungan." },
  ];

  for (const polyclinic of polyclinics) {
    await prisma.polyclinic.upsert({
      where: { name: polyclinic.name },
      update: { description: polyclinic.description },
      create: polyclinic,
    });
  }

  const doctors = [
    { name: "dr. Andi Pratama", specialization: "Dokter Umum", polyclinicName: "Poli Umum" },
    { name: "dr. Maya Lestari", specialization: "Dokter Umum", polyclinicName: "Poli Umum" },
    { name: "drg. Rina Kartika", specialization: "Dokter Gigi", polyclinicName: "Poli Gigi" },
    { name: "dr. Budi Santoso, Sp.A", specialization: "Spesialis Anak", polyclinicName: "Poli Anak" },
    { name: "dr. Sri Wahyuni, Sp.OG", specialization: "Spesialis Kandungan", polyclinicName: "Poli Kandungan" },
  ];

  for (const doctor of doctors) {
    const polyclinic = await prisma.polyclinic.findUniqueOrThrow({
      where: { name: doctor.polyclinicName },
    });
    const existing = await prisma.doctor.findFirst({
      where: { name: doctor.name, polyclinicId: polyclinic.id },
    });

    if (!existing) {
      await prisma.doctor.create({
        data: {
          name: doctor.name,
          specialization: doctor.specialization,
          polyclinicId: polyclinic.id,
        },
      });
    }
  }

  const schedules = [
    { doctorName: "dr. Andi Pratama", dayOfWeek: 1, startTime: "08:00", endTime: "12:00", quota: 10 },
    { doctorName: "dr. Andi Pratama", dayOfWeek: 3, startTime: "08:00", endTime: "12:00", quota: 10 },
    { doctorName: "dr. Andi Pratama", dayOfWeek: 5, startTime: "13:00", endTime: "16:00", quota: 8 },
    { doctorName: "dr. Maya Lestari", dayOfWeek: 2, startTime: "09:00", endTime: "13:00", quota: 10 },
    { doctorName: "dr. Maya Lestari", dayOfWeek: 4, startTime: "09:00", endTime: "13:00", quota: 10 },
    { doctorName: "drg. Rina Kartika", dayOfWeek: 2, startTime: "10:00", endTime: "14:00", quota: 6 },
    { doctorName: "drg. Rina Kartika", dayOfWeek: 4, startTime: "10:00", endTime: "14:00", quota: 6 },
    { doctorName: "dr. Budi Santoso, Sp.A", dayOfWeek: 1, startTime: "09:00", endTime: "12:00", quota: 8 },
    { doctorName: "dr. Budi Santoso, Sp.A", dayOfWeek: 3, startTime: "09:00", endTime: "12:00", quota: 8 },
    { doctorName: "dr. Budi Santoso, Sp.A", dayOfWeek: 6, startTime: "09:00", endTime: "11:00", quota: 6 },
    { doctorName: "dr. Sri Wahyuni, Sp.OG", dayOfWeek: 2, startTime: "13:00", endTime: "16:00", quota: 6 },
    { doctorName: "dr. Sri Wahyuni, Sp.OG", dayOfWeek: 5, startTime: "13:00", endTime: "16:00", quota: 6 },
  ];

  for (const schedule of schedules) {
    const doctor = await prisma.doctor.findFirstOrThrow({
      where: { name: schedule.doctorName },
    });

    await prisma.doctorSchedule.upsert({
      where: {
        doctorId_dayOfWeek_startTime: {
          doctorId: doctor.id,
          dayOfWeek: schedule.dayOfWeek,
          startTime: schedule.startTime,
        },
      },
      update: {
        endTime: schedule.endTime,
        quota: schedule.quota,
      },
      create: {
        doctorId: doctor.id,
        dayOfWeek: schedule.dayOfWeek,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        quota: schedule.quota,
      },
    });
  }

  console.log("Seed selesai.");
  console.log("Admin  : admin@klinik.test (password dari SEED_ADMIN_PASSWORD)");
  console.log("Pasien : pasien@klinik.test (password dari SEED_PATIENT_PASSWORD)");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
