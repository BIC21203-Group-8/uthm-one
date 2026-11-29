// Creates .env from .env.example with a random AUTH_SECRET. Safe to run again: keeps an existing .env.
import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

if (existsSync(".env")) {
  console.log(".env already exists, keeping it.");
} else {
  copyFileSync(".env.example", ".env");
  const secret = randomBytes(32).toString("base64");
  writeFileSync(
    ".env",
    readFileSync(".env", "utf8").replace(
      'AUTH_SECRET=""',
      `AUTH_SECRET="${secret}"`,
    ),
  );
  console.log("Created .env");
}
