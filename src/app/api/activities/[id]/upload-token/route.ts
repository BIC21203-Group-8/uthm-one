// Owner: Kai Teng · On Vercel the browser uploads a file straight to the blob store (see
// src/server/uploads.ts). This checks the student may upload to the activity now and gives the
// browser a short-lived token for one file, up to 100 MB, at an address we pick. The browser then
// posts that address to /api/activities/[id]/submission to save the file.
import { randomUUID } from "node:crypto";
import path from "node:path";

import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";

import { auth } from "~/server/auth";
import {
  blobFolder,
  MAX_UPLOAD_BYTES,
  blobStoreEnabled,
} from "~/server/uploads";
import { getUploadTarget } from "~/shared/data";
import { getT } from "~/shared/i18n/server";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  const t = await getT();
  if (!(await auth())) return error(t("Please sign in again."), 401);
  if (!blobStoreEnabled()) return error(t("Upload failed · try again"), 404);
  const { id } = await params;

  const { name, size } = (await request.json().catch(() => ({}))) as {
    name?: unknown;
    size?: unknown;
  };
  if (typeof size === "number" && size > MAX_UPLOAD_BYTES) {
    return error(t("File too large (max 100 MB)."), 413);
  }

  const target = await getUploadTarget(id);
  if (!target.ok) return error(target.error, 403);

  // A random name (never trust the browser's), keeping the extension
  const ext = path
    .extname(typeof name === "string" ? name : "")
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, "")
    .slice(0, 10);
  const pathname = `${blobFolder(id)}${randomUUID()}${ext}`;

  const token = await generateClientTokenFromReadWriteToken({
    pathname,
    maximumSizeInBytes: MAX_UPLOAD_BYTES,
    addRandomSuffix: false,
    validUntil: Date.now() + 60 * 60 * 1000,
  });
  return Response.json({ ok: true, pathname, token });
}

function error(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}
