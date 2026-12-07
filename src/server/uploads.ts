import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

// Files students upload (screens 22 and 24) live in /uploads at the project root, NOT in /public:
// - `next start` only serves files that were in /public at build time, so new uploads would 404;
// - anything in /public is open to everyone. These go through /api/activities/[id]/files/[fileId],
//   which checks the student may see the file first.
// Swap these three functions for S3 or similar when the app is hosted.

const ROOT = path.join(process.cwd(), "uploads");

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB, from the design (screen 22)

// Saves the file under a random name (never trust the browser's name) and returns its key.
export async function saveUpload(file: File): Promise<string> {
  const ext = path
    .extname(file.name)
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, "")
    .slice(0, 10);
  const key = `uploads/${randomUUID()}${ext}`;
  await mkdir(ROOT, { recursive: true });
  await writeFile(fullPath(key)!, Buffer.from(await file.arrayBuffer()));
  return key;
}

// Deletes a stored file. Keys that aren't uploads (sample data such as "#") are ignored.
export async function deleteUpload(key: string | null | undefined) {
  const file = fullPath(key);
  if (file) await rm(file, { force: true });
}

// A web stream of a stored file, or null if there is no such file.
export async function readUpload(key: string | null | undefined) {
  const file = fullPath(key);
  if (!file) return null;
  try {
    const { size } = await stat(file);
    const stream = Readable.toWeb(createReadStream(file)) as ReadableStream;
    return { stream, size };
  } catch {
    return null;
  }
}

// "uploads/abc.pdf" -> absolute path inside ROOT. Null for anything else, so a key can't point outside.
function fullPath(key: string | null | undefined) {
  if (!key?.startsWith("uploads/")) return null;
  const file = path.join(ROOT, path.basename(key));
  return file.startsWith(ROOT + path.sep) ? file : null;
}
