// Owner: Kai Teng · Upload a file for an assignment (screen 22) or a group (screen 24).
// A route handler, not a server action: server actions take at most 1 MB, and the browser can only
// report upload progress (screen 22b) for a plain request.
// Two kinds of request (see src/server/uploads.ts):
// - Locally: the file itself, as multipart form data, saved to the disk.
// - On Vercel: JSON { url, name } for a file the browser already put in the blob store.
import { revalidatePath } from "next/cache";

import { auth } from "~/server/auth";
import { getT } from "~/shared/i18n/server";
import {
  checkBlobUpload,
  deleteUpload,
  MAX_UPLOAD_BYTES,
  saveUpload,
  blobStoreEnabled,
} from "~/server/uploads";
import { getUploadTarget, saveSubmissionFile } from "~/shared/data";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  const t = await getT();
  if (!(await auth())) return error(t("Please sign in again."), 401);
  const { id } = await params;

  const size = Number(request.headers.get("content-length") ?? 0);
  if (size > MAX_UPLOAD_BYTES + 64 * 1024) {
    return error(t("File too large (max 100 MB)."), 413);
  }

  const target = await getUploadTarget(id);
  if (!target.ok) return error(target.error, 403);

  let saved: { fileUrl: string; fileName: string; sizeBytes: number };
  if (request.headers.get("content-type")?.startsWith("application/json")) {
    const { url, name } = (await request.json().catch(() => ({}))) as {
      url?: unknown;
      name?: unknown;
    };
    const blob =
      typeof url === "string" ? await checkBlobUpload(url, id) : null;
    if (typeof url !== "string" || typeof name !== "string" || !blob) {
      return error(t("Upload failed · try again"), 400);
    }
    saved = { fileUrl: url, fileName: name, sizeBytes: blob.size };
  } else {
    // Vercel's disk is read-only: without a blob store there is nowhere to keep the file
    if (process.env.VERCEL && !blobStoreEnabled()) {
      return error(t("Upload failed · try again"), 503);
    }
    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || file.size === 0) {
      return error(t("Please choose a file."), 400);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return error(t("File too large (max 100 MB)."), 413);
    }
    saved = {
      fileUrl: await saveUpload(file),
      fileName: file.name,
      sizeBytes: file.size,
    };
  }

  try {
    await saveSubmissionFile(id, target, {
      ...saved,
      fileName: saved.fileName.slice(0, 200),
    });
  } catch (e) {
    await deleteUpload(saved.fileUrl); // don't keep a file nothing points to
    throw e;
  }

  revalidatePath("/activities", "layout");
  return Response.json({ ok: true });
}

function error(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}
