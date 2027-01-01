import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL belum diatur di file .env");
  }

  const needsSsl =
    databaseUrl.includes("tidbcloud.com") ||
    databaseUrl.includes("ssl=true") ||
    databaseUrl.includes("sslmode=require") ||
    databaseUrl.includes("sslaccept=strict");

  const adapter = needsSsl
    ? (() => {
        const parsed = new URL(databaseUrl);
        return new PrismaMariaDb({
          host: parsed.hostname,
          port: Number(parsed.port) || 4000,
          user: decodeURIComponent(parsed.username),
          password: decodeURIComponent(parsed.password),
          database: parsed.pathname.replace(/^\//, ""),
          ssl: { rejectUnauthorized: true },
        });
      })()
    : new PrismaMariaDb(databaseUrl);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
