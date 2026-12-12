// Owner: Kai Teng · Design: screens 22 "Individual assignment", 22b "uploading" and 22c "upload failed"
import { IconCheck } from "@tabler/icons-react";
import { notFound, redirect } from "next/navigation";

import { getActivity } from "~/shared/data";
import { formatDate, formatTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { DueBox } from "../_components/DueBox";
import { DownloadButton, FileRow } from "../_components/FileRow";
import { FileUploader } from "../_components/FileUploader";
import { NoteToLecturer } from "../_components/NoteToLecturer";
import { RemoveFileButton } from "../_components/RemoveFileButton";

export default async function AssignmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const activity = await getActivity(id);
  if (!activity) notFound();
  if (activity.isGroup) redirect(`/activities/${id}/group`); // screens 23 and 24

  const { submission } = activity;

  return (
    <>
      <PageHeader title={activity.title} backHref="/activities" />

      <div className="space-y-4">
        <p className="text-caption text-muted -mt-3">
          {activity.course.code} {activity.course.name} · Individual
          {activity.outOf != null && ` · ${activity.outOf}%`}
        </p>

        <DueBox
          dueAt={activity.dueAt}
          note="Late submissions are marked down 10% a day"
        />

        <p className="text-meta">{activity.description}</p>

        {activity.briefName && (
          <FileRow
            name={activity.briefName}
            sizeBytes={activity.briefSizeBytes}
            detail="from lecturer"
            action={
              activity.briefUrl && (
                <DownloadButton
                  href={activity.briefUrl}
                  label={activity.briefName}
                />
              )
            }
          />
        )}

        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-body font-bold">Your files</h2>
            <Status activity={activity} />
          </div>

          {submission?.files.map((f) => (
            <FileRow
              key={f.id}
              name={f.fileName}
              sizeBytes={f.sizeBytes}
              detail={`uploaded ${formatDate(f.uploadedAt)}, ${formatTime(f.uploadedAt)}`}
              action={
                activity.canChange ? (
                  <RemoveFileButton
                    activityId={id}
                    fileId={f.id}
                    fileName={f.fileName}
                  />
                ) : (
                  f.downloadable && (
                    <DownloadButton
                      href={`/api/submission-files/${f.id}`}
                      label={f.fileName}
                    />
                  )
                )
              }
            />
          ))}

          {activity.canUpload ? (
            <FileUploader
              activityId={id}
              label="Upload file"
              hint={
                activity.dueAt < new Date()
                  ? "Any file type · up to 100 MB · this will be marked late"
                  : "Any file type · up to 100 MB · you can add more files until the due date"
              }
            />
          ) : (
            <p className="text-caption text-muted">
              {activity.lockedReason}: files can no longer be changed.
            </p>
          )}

          {submission && (
            <NoteToLecturer
              activityId={id}
              note={submission.note ?? ""}
              disabled={submission.score != null}
            />
          )}
        </section>
      </div>
    </>
  );
}

function Status({
  activity,
}: {
  activity: NonNullable<Awaited<ReturnType<typeof getActivity>>>;
}) {
  const { submission } = activity;
  if (submission?.score != null) {
    return (
      <span className="text-meta text-green font-bold">
        Graded · {submission.score}
        {activity.outOf != null && ` / ${activity.outOf}`}
      </span>
    );
  }
  if (submission) {
    return (
      <span
        className={`text-meta flex items-center gap-1 font-bold ${submission.late ? "text-amber" : "text-green"}`}
      >
        <IconCheck className="size-4" />
        {submission.late ? "Submitted late" : "Submitted"}
      </span>
    );
  }
  if (activity.dueAt < new Date()) {
    return <span className="text-meta text-red font-bold">Overdue</span>;
  }
  return <span className="text-meta text-muted font-bold">Not submitted</span>;
}
