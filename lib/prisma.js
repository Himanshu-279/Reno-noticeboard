import { PrismaClient } from "@prisma/client";

// Reuse one PrismaClient across hot reloads in dev, otherwise every file
// change would open a fresh connection pool and exhaust the database.
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
