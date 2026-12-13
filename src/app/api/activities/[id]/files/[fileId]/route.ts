// Owner: Kai Teng · Download a submitted file: the student's own, or one from their group.
import { auth } from "~/server/auth";
import { readUpload } from "~/server/uploads";
import { getMySubmissionFile } from "~/shared/data";

type Context = { params: Promise<{ id: string; fileId: string }> };

export async function GET(_request: Request, { params }: Context) {
  if (!(await auth())) return new Response("Please sign in.", { status: 401 });
  const { id, fileId } = await params;

  const found = await getMySubmissionFile(id, fileId);
  const file = await readUpload(found?.fileUrl);
  if (!found || !file) return new Response("Not found.", { status: 404 });

  return new Response(file.stream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(file.size),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(found.fileName)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
