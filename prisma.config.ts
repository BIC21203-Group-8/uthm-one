// Prisma CLI config. Locally nothing changes: the CLI uses DATABASE_URL (prisma/db.sqlite).
// On Vercel, where TURSO_DATABASE_URL is set, `prisma db push` and `prisma db seed` talk to
// Turso instead, through the libSQL driver adapter (see scripts/vercel-build.mjs).
import { existsSync } from "node:fs";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { defineConfig, type PrismaConfig } from "prisma/config";

// With a config file Prisma no longer reads .env on its own.
if (existsSync(".env")) process.loadEnvFile(".env");

const base = {
  schema: "prisma/schema.prisma",
  migrations: { seed: "tsx prisma/seed.ts" },
} satisfies PrismaConfig;

const tursoUrl = process.env.TURSO_DATABASE_URL;
// The schema's `url = env("DATABASE_URL")` must resolve even though the adapter replaces it.
if (tursoUrl) process.env.DATABASE_URL ??= "file:./unused-with-turso.db";

export default defineConfig(
  tursoUrl
    ? {
        ...base,
        experimental: { adapter: true },
        engine: "js",
        adapter: async () =>
          new PrismaLibSQL({
            url: tursoUrl,
            authToken: process.env.TURSO_AUTH_TOKEN,
          }),
      }
    : base,
);
