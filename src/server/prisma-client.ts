import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { PrismaClient, type Prisma } from "../../generated/prisma";

// One place that decides which database Prisma talks to (used by the app and by prisma/seed.ts):
// - TURSO_DATABASE_URL set (Vercel, or a local `npm run db:turso:*`): Turso, over the libSQL adapter.
// - otherwise: the local SQLite file in DATABASE_URL, as before.
export function createPrismaClient(
  options: Omit<Prisma.PrismaClientOptions, "adapter"> = {},
) {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) return new PrismaClient(options);
  const adapter = new PrismaLibSQL({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  return new PrismaClient({ ...options, adapter });
}
