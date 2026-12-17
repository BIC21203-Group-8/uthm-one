import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { del, get, head } from "@vercel/blob";

// Files students upload (screens 22 and 24) are kept in one of two places:
//
// - On Vercel: a private Vercel Blob store (BLOB_READ_WRITE_TOKEN is set). Vercel's disk is
//   read-only and a request body can't be over 4.5 MB, so the browser uploads straight to the
//   store (see /api/activities/[id]/upload-token) and then tells us the file's address.
//   The key saved in the database is the blob's URL.
// - Locally: /uploads at the project root, NOT /public (`next start` only serves what was in
//   /public at build time, and anything there is open to everyone). The key is "uploads/<random>".
//
// Either way files are only read through /api/activities/[id]/files/[fileId], which checks the
// student may see the file first.

const ROOT = path.join(process.cwd(), "uploads");

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB, from the design (screen 22)

// True when uploads go to Vercel Blob rather than the local disk.
export const blobStoreEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;

// Where one activity's files go in the blob store. The upload token only allows this folder.
// Production and preview share the store, so each keeps to its own folder, which
// scripts/vercel-build.mjs empties on every deploy along with that environment's database.
export const blobFolder = (activityId: string) =>
  `${process.env.VERCEL_ENV ?? "local"}/submissions/${activityId}/`;

// Saves a file to the local disk under a random name (never trust the browser's name) and
// returns its key.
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

// Checks a file the browser says it uploaded to the blob store: it must be in our store, in this
// activity's folder, and not too large. Returns its size, or null if it doesn't pass.
export async function checkBlobUpload(url: string, activityId: string) {
  if (!blobStoreEnabled() || !isBlobUrl(url)) return null;
  try {
    const blob = await head(url);
    if (!blob.pathname.startsWith(blobFolder(activityId))) return null;
    if (blob.size === 0 || blob.size > MAX_UPLOAD_BYTES) {
      await del(url);
      return null;
    }
    return { size: blob.size };
  } catch {
    return null; // not in our store
  }
}

// Deletes a stored file. Keys that aren't uploads (sample data such as "#") are ignored.
export async function deleteUpload(key: string | null | undefined) {
  if (key && isBlobUrl(key)) {
    if (blobStoreEnabled()) await del(key);
    return;
  }
  const file = fullPath(key);
  if (file) await rm(file, { force: true });
}

// A web stream of a stored file, or null if there is no such file.
export async function readUpload(
  key: string | null | undefined,
): Promise<{ stream: ReadableStream; size: number } | null> {
  if (key && isBlobUrl(key)) {
    if (!blobStoreEnabled()) return null;
    try {
      const result = await get(key, { access: "private" });
      if (result?.statusCode !== 200) return null;
      return { stream: result.stream, size: result.blob.size };
    } catch {
      return null;
    }
  }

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

function isBlobUrl(key: string) {
  try {
    const url = new URL(key);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

// "uploads/abc.pdf" -> absolute path inside ROOT. Null for anything else, so a key can't point outside.
function fullPath(key: string | null | undefined) {
  if (!key?.startsWith("uploads/")) return null;
  const file = path.join(ROOT, path.basename(key));
  return file.startsWith(ROOT + path.sep) ? file : null;
}
