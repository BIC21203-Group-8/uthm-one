// Owner: Kai Teng · Design: screen 22 "Individual assignment"
import { notFound } from "next/navigation";
import { IconX } from "@tabler/icons-react";
import { getMyActivity } from "~/shared/data";
import { dueTag, formatDateTime, timeLeft } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, FileIcon, Tag } from "~/shared/ui";
import { UploadForm } from "./_components/UploadForm";

export default async function ActivityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const activity = await getMyActivity(id);
  if (!activity) notFound();

  const submission = activity.submissions[0];
  const due = dueTag(activity.dueAt);
  const fileName = submission?.fileUrl?.split("/").pop();
  const isGroup = activity.isGroup;

  return (
    <div className="space-y-4">
      <PageHeader title={activity.title} backHref="/activities" />

      <p className="text-caption text-muted">
        {activity.course.name} · {isGroup ? "Group" : "Individual"} ·{" "}
        {activity.course.code}
        {activity.outOf != null && ` · ${activity.outOf}%`}
      </p>

      <Card>
        <div className="flex items-start justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="text-caption text-muted">
              Due {formatDateTime(activity.dueAt)}
            </p>
            <p className="text-caption text-muted">
              Late submissions are marked down 10% a day
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-heading text-blue font-extrabold">
              {timeLeft(activity.dueAt)}
            </p>
            <p className="text-caption text-muted">left</p>
          </div>
        </div>
      </Card>

      <p className="text-meta text-ink">{activity.description}</p>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-meta font-bold">Your files</p>
          {submission ? (
            <Tag colour="green">Submitted</Tag>
          ) : (
            <Tag colour={due.colour}>{due.label}</Tag>
          )}
        </div>

        {submission && fileName ? (
          <Card>
            <div className="flex items-center gap-3 p-4">
              <FileIcon type={fileName} />
              <div className="min-w-0 flex-1">
                <p className="text-meta truncate font-semibold">{fileName}</p>
                <p className="text-caption text-muted">
                  Uploaded {formatDateTime(submission.submittedAt)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Remove file"
                className="bg-soft text-muted flex size-8 items-center justify-center rounded-full"
              >
                <IconX className="size-4" />
              </button>
            </div>
          </Card>
        ) : (
          <p className="text-caption text-muted">No file submitted yet.</p>
        )}

        <UploadForm activityId={activity.id} />
      </section>
    </div>
  );
}
