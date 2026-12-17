// Owner: Kai Teng · Design: screens 22 "Individual assignment", 22b "uploading" and 22c "upload failed"
import { IconCheck } from "@tabler/icons-react";
import { notFound, redirect } from "next/navigation";

import { getActivity } from "~/shared/data";
import { formatDate, formatTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { blobStoreEnabled } from "~/server/uploads";
import { DueBox } from "../_components/DueBox";
import { DownloadButton, FileRow } from "../_components/FileRow";
import { FileUploader } from "../_components/FileUploader";
import { NoteToLecturer } from "../_components/NoteToLecturer";
import { RemoveFileButton } from "../_components/RemoveFileButton";

import { getT } from "~/shared/i18n/server";

export default async function AssignmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getT();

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
          {activity.course.code} {activity.course.name} {t("· Individual")}
          {activity.outOf != null && ` · ${activity.outOf}%`}
        </p>

        <DueBox
          dueAt={activity.dueAt}
          note={t("Late submissions are marked down 10% a day")}
        />

        <p className="text-meta">{activity.description}</p>

        {activity.briefName && (
          <FileRow
            name={activity.briefName}
            sizeBytes={activity.briefSizeBytes}
            detail={t("from lecturer")}
            action={
              activity.briefUrl && (
                <DownloadButton
                  href={activity.briefUrl}
                  label={t("Download {name}", { name: activity.briefName })}
                />
              )
            }
          />
        )}

        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-body font-bold">{t("Your files")}</h2>
            <Status activity={activity} />
          </div>

          {submission?.files.map((f) => (
            <FileRow
              key={f.id}
              name={f.name}
              sizeBytes={f.sizeBytes}
              detail={t("uploaded {v0}, {v1}", {
                v0: t.date(formatDate(f.uploadedAt)),
                v1: t.date(formatTime(f.uploadedAt)),
              })}
              action={
                activity.canChange ? (
                  <RemoveFileButton
                    activityId={id}
                    fileId={f.id}
                    fileName={f.name}
                  />
                ) : (
                  f.downloadable && (
                    <DownloadButton
                      href={`/api/activities/${id}/files/${f.id}`}
                      label={t("Download {name}", { name: f.name })}
                    />
                  )
                )
              }
            />
          ))}

          {activity.canUpload ? (
            <FileUploader
              activityId={id}
              direct={blobStoreEnabled()}
              label={t("Upload file")}
              hint={
                activity.dueAt < new Date()
                  ? t("Any file type · up to 100 MB · this will be marked late")
                  : t(
                      "Any file type · up to 100 MB · you can replace files until the due date",
                    )
              }
            />
          ) : (
            <p className="text-caption text-muted">
              {t(activity.lockedReason ?? "")}
              {t(": files can no longer be changed.")}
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

async function Status({
  activity,
}: {
  activity: NonNullable<Awaited<ReturnType<typeof getActivity>>>;
}) {
  const t = await getT();

  const { submission } = activity;
  if (submission?.score != null) {
    return (
      <span className="text-meta text-green font-bold">
        {t("Graded ·")} {submission.score}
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
        {submission.late ? t("Submitted late") : t("Submitted")}
      </span>
    );
  }
  if (activity.dueAt < new Date()) {
    return <span className="text-meta text-red font-bold">{t("Overdue")}</span>;
  }
  return (
    <span className="text-meta text-muted font-bold">{t("Not submitted")}</span>
  );
}
