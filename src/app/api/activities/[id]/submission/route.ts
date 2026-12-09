// Owner: Kai Teng · Upload a file for an assignment (screen 22) or a group (screen 24).
// A route handler, not a server action: server actions take at most 1 MB, and the browser can only
// report upload progress (screen 22b) for a plain request.
import { revalidatePath } from "next/cache";

import { auth } from "~/server/auth";
import { getT } from "~/shared/i18n/server";
import { deleteUpload, MAX_UPLOAD_BYTES, saveUpload } from "~/server/uploads";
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

  const file = (await request.formData()).get("file");
  if (!(file instanceof File) || file.size === 0) {
    return error(t("Please choose a file."), 400);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return error(t("File too large (max 100 MB)."), 413);
  }

  const fileUrl = await saveUpload(file);
  try {
    await saveSubmissionFile(id, target, {
      fileUrl,
      fileName: file.name.slice(0, 200),
      sizeBytes: file.size,
    });
  } catch (e) {
    await deleteUpload(fileUrl); // don't keep a file nothing points to
    throw e;
  }

  revalidatePath("/activities", "layout");
  return Response.json({ ok: true });
}

function error(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}
