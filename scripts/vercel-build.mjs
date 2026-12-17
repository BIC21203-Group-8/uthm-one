// Vercel's build command (`npm run vercel-build`). Every deploy wipes its Turso database,
// recreates the tables from prisma/schema.prisma and loads the demo data, then builds the app:
// - Production (pushes to main): the production Turso database.
// - Preview (every other branch): the preview Turso database, if one is set up in Vercel.
// Locally just use `npm run build`; this script refuses to run outside Vercel.
import { execSync } from "node:child_process";
import { createClient } from "@libsql/client";
import { del, list } from "@vercel/blob";

const target = process.env.VERCEL_ENV; // "production" | "preview" | "development"
if (!process.env.VERCEL) {
  console.error(
    "vercel-build only runs on Vercel. Use `npm run build` locally.",
  );
  process.exit(1);
}
if (!process.env.TURSO_DATABASE_URL) {
  console.error(
    `TURSO_DATABASE_URL is not set for the ${target} environment in Vercel. ` +
      "Add it (and TURSO_AUTH_TOKEN) under Project Settings > Environment Variables.",
  );
  process.exit(1);
}

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

console.log(`Resetting and seeding the ${target} Turso database...`);
await resetDatabase();
await clearUploads();
run("npx prisma db seed");
run("npx next build");

// Deletes the files students uploaded to this environment's folder of the blob store, since the
// database rows pointing at them are gone. See src/server/uploads.ts.
async function clearUploads() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;
  let cursor;
  let count = 0;
  do {
    const page = await list({ prefix: `${target}/`, cursor, limit: 1000 });
    if (page.blobs.length > 0) {
      await del(page.blobs.map((b) => b.url));
      count += page.blobs.length;
    }
    cursor = page.cursor;
  } while (cursor);
  console.log(`Deleted ${count} uploaded files from the blob store.`);
}

// Wipes the database and creates empty tables from prisma/schema.prisma.
// Done by hand because `prisma db push` can't reset a Turso database, and it tries to drop
// Turso's own __turso_internal_* tables. The CREATE TABLE statements come from Prisma itself.
async function resetDatabase() {
  const client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  const { rows } = await client.execute(
    // Skip internal tables: sqlite_*, libsql_*, Turso's __turso_internal_* and anything else starting "__".
    "SELECT name FROM sqlite_master WHERE type = 'table' AND substr(name, 1, 7) NOT IN ('sqlite_', 'libsql_') " +
      "AND substr(name, 1, 2) != '__' AND substr(name, 1, 11) != '_litestream'",
  );
  const names = rows.map((row) => String(row.name));
  if (names.length > 0) {
    // One request, so foreign_keys=OFF applies to the drops that follow.
    await client.executeMultiple(
      [
        "PRAGMA foreign_keys = OFF",
        ...names.map((n) => `DROP TABLE "${n.replaceAll('"', '""')}"`),
      ].join(";\n") + ";",
    );
  }
  console.log(`Dropped ${names.length} tables.`);

  const createTables = execSync(
    "npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script",
    { encoding: "utf8" },
  );
  await client.executeMultiple(createTables);
  client.close();
  console.log("Created the tables from prisma/schema.prisma.");
}
