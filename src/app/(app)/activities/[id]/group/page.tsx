// Owner: Kai Teng · Design: screens 23 "Choose a group" and 24 "Group assignment"
import { IconUsers } from "@tabler/icons-react";
import { notFound, redirect } from "next/navigation";

import {
  getActivity,
  getActivityGroups,
  getGroupMessages,
  MESSAGE_MAX,
} from "~/shared/data";
import { formatDate, formatDateTime, timeAgo } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Avatar, Card, EmptyState, Tag } from "~/shared/ui";
import { blobStoreEnabled } from "~/server/uploads";
import { DueBox } from "../../_components/DueBox";
import { DownloadButton, FileRow } from "../../_components/FileRow";
import { FileUploader } from "../../_components/FileUploader";
import { RemoveFileButton } from "../../_components/RemoveFileButton";
import { GroupChat } from "./_components/GroupChat";
import { GroupPicker } from "./_components/GroupPicker";
import { LeaveGroupButton } from "./_components/LeaveGroupButton";

import { getT } from "~/shared/i18n/server";

type Activity = NonNullable<Awaited<ReturnType<typeof getActivity>>>;

export default async function GroupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const activity = await getActivity(id);
  if (!activity) notFound();
  if (!activity.isGroup) redirect(`/activities/${id}`);

  return activity.group ? (
    <GroupAssignment activity={activity} group={activity.group} />
  ) : (
    <ChooseGroup activity={activity} />
  );
}

// Screen 23: not in a group yet.
async function ChooseGroup({ activity }: { activity: Activity }) {
  const t = await getT();

  const groups = await getActivityGroups(activity.id);
  const joinBy = activity.joinBy ?? activity.dueAt;
  const closed = joinBy <= new Date();

  return (
    <div
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col"
    >
      <PageHeader title={t("Choose a group")} backHref="/activities" />

      <p className="text-caption text-muted -mt-3 mb-3">
        {activity.course.code} {activity.course.name} · {activity.title}
      </p>

      <div className="rounded-card bg-soft mb-4 px-4 py-3">
        <p className="text-meta font-bold">
          {closed ? t("Joining closed") : t("Join by")}{" "}
          {t.date(formatDateTime(joinBy))}
        </p>
        <p className="text-caption text-muted">
          {activity.groupSize} {t("per group ·")} {groups.length}{" "}
          {groups.length === 1 ? t("group") : t("groups")}
        </p>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={<IconUsers className="size-6" />}
          title={t("No groups yet")}
          text={t(
            "Your lecturer hasn't set up groups for this activity. Check back later.",
          )}
        />
      ) : (
        <GroupPicker
          activityId={activity.id}
          groups={groups}
          groupSize={activity.groupSize}
          closed={closed}
        />
      )}
    </div>
  );
}

// Screen 24: the student's group, its file, the chat and the upload box.
async function GroupAssignment({
  activity,
  group,
}: {
  activity: Activity;
  group: NonNullable<Activity["group"]>;
}) {
  const t = await getT();

  const { submission } = activity;
  const canLeave = (activity.joinBy ?? activity.dueAt) > new Date();
  const messages = await getGroupMessages(activity.id);

  return (
    <>
      <PageHeader title={activity.title} backHref="/activities" />

      <div className="space-y-4">
        <p className="text-caption text-muted -mt-3">
          {activity.course.code} {activity.course.name} {t("· Group")}
          {activity.outOf != null && ` · ${activity.outOf}%`}
        </p>

        <DueBox dueAt={activity.dueAt} note={t("One submission per group")} />

        {activity.description && (
          <p className="text-meta">{activity.description}</p>
        )}

        <section className="space-y-2 pt-1">
          <h2 className="text-body font-bold">{group.name}</h2>
          <Card>
            {group.members.map((m) => {
              const leader = m.id === group.leaderId;
              return (
                <div key={m.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar name={m.name} />
                  <div className="min-w-0 flex-1">
                    <p className="text-meta truncate font-bold">
                      {m.name}
                      {m.id === activity.me && (
                        <span className="text-caption text-muted font-medium">
                          {" "}
                          {t("· you")}
                        </span>
                      )}
                    </p>
                    {leader && (
                      <p className="text-caption text-muted">{m.matricNo}</p>
                    )}
                  </div>
                  {leader ? (
                    <Tag colour="blue">{t("Leader")}</Tag>
                  ) : (
                    <span className="text-caption text-muted">
                      {m.matricNo}
                    </span>
                  )}
                </div>
              );
            })}
          </Card>
        </section>

        <section className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-body font-bold">{t("Group files")}</h2>
            {submission?.score != null && (
              <span className="text-meta text-green font-bold">
                {t("Graded ·")} {submission.score}
                {activity.outOf != null && ` / ${activity.outOf}`}
              </span>
            )}
          </div>

          {submission ? (
            submission.files.map((f) => (
              <FileRow
                key={f.id}
                name={f.name}
                sizeBytes={f.sizeBytes}
                detail={t("by {who}, {date}", {
                  who: f.uploadedBy?.split(" ")[0] ?? t("you"),
                  date: t.date(formatDate(f.uploadedAt)),
                })}
                action={
                  <div className="flex gap-2">
                    {f.downloadable && (
                      <DownloadButton
                        href={`/api/activities/${activity.id}/files/${f.id}`}
                        label={t("Download {name}", { name: f.name })}
                      />
                    )}
                    {activity.canChange && (
                      <RemoveFileButton
                        activityId={activity.id}
                        fileId={f.id}
                        fileName={f.name}
                      />
                    )}
                  </div>
                }
              />
            ))
          ) : (
            <p className="text-caption text-muted">
              {t("No file uploaded yet.")}
            </p>
          )}

          {activity.canUpload ? (
            <FileUploader
              activityId={activity.id}
              direct={blobStoreEnabled()}
              label={t("Upload for {name}", { name: group.name })}
              hint={
                activity.dueAt < new Date()
                  ? t("The due date has passed · this will be marked late")
                  : t("Everyone in the group sees and can replace files")
              }
            />
          ) : (
            <p className="text-caption text-muted">
              {t(activity.lockedReason ?? "")}
              {t(": files can no longer be changed.")}
            </p>
          )}
        </section>

        {messages && (
          <GroupChat
            activityId={activity.id}
            messages={messages.map(({ createdAt, ...m }) => ({
              ...m,
              when: t.date(timeAgo(createdAt)),
            }))}
            members={group.members.map(({ id, name }) => ({ id, name }))}
            me={activity.me}
            maxLength={MESSAGE_MAX}
          />
        )}

        {canLeave && (
          <LeaveGroupButton activityId={activity.id} groupName={group.name} />
        )}
      </div>
    </>
  );
}
