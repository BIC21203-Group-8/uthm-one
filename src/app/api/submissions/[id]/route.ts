// Owner: Kai Teng · Download a submitted file: the student's own, or one from their group.
import { auth } from "~/server/auth";
import { readUpload } from "~/server/uploads";
import { getMySubmissionFile } from "~/shared/data";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  if (!(await auth())) return new Response("Please sign in.", { status: 401 });
  const { id } = await params;

  const submission = await getMySubmissionFile(id);
  const file = await readUpload(submission?.fileUrl);
  if (!submission || !file) return new Response("Not found.", { status: 404 });

  const name = submission.fileName ?? "file";
  return new Response(file.stream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(file.size),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
