// Owner: Kai Teng · Download one file of a submission: the student's own, or one from their group.
import { auth } from "~/server/auth";
import { readUpload } from "~/server/uploads";
import { getMySubmissionFileById } from "~/shared/data";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  if (!(await auth())) return new Response("Please sign in.", { status: 401 });
  const { id } = await params;

  const file = await getMySubmissionFileById(id);
  const stored = await readUpload(file?.fileUrl);
  if (!file || !stored) return new Response("Not found.", { status: 404 });

  return new Response(stored.stream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(stored.size),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
