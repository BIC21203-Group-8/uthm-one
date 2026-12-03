// Vercel's build command (`npm run vercel-build`). Every deploy wipes its Turso database,
// recreates the tables from prisma/schema.prisma and loads the demo data, then builds the app:
// - Production (pushes to main): the production Turso database.
// - Preview (every other branch): the preview Turso database, if one is set up in Vercel.
// Locally just use `npm run build`; this script refuses to run outside Vercel.
import { execSync } from "node:child_process";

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
run("npx prisma db push --force-reset --skip-generate");
run("npx prisma db seed");
run("npx next build");
