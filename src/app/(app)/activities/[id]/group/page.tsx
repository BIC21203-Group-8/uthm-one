// Owner: Kai Teng · Design: screens 23 "Choose a group" and 24 "Group assignment"
import { notFound } from "next/navigation";

import {
  getActivityGroups,
  getGroupFiles,
  getMyActivity,
  getMyGroup,
} from "~/shared/data";
import { dueTag, formatDateTime, timeLeft } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Avatar, Card, FileIcon, Tag } from "~/shared/ui";
import { GroupUploadForm } from "./GroupUploadForm";
import { JoinGroupButton } from "./JoinGroupButton";

export default async function GroupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const activity = await getMyActivity(id);
  if (!activity) notFound();

  const myGroup = await getMyGroup(id);

  // Screen 23: no group yet, so list the groups to join.
  if (!myGroup) {
    const groups = await getActivityGroups(id);
    const due = dueTag(activity.dueAt);

    return (
      <div className="space-y-4">
        <PageHeader title="Choose a group" backHref={`/activities/${id}`} />

        <p className="text-caption text-muted">
          {activity.course.code} · {activity.title}
        </p>

        <Card>
          <div className="flex items-center justify-between gap-3 p-4">
            <p className="text-caption text-muted">
              Join by {formatDateTime(activity.dueAt)}
            </p>
            <Tag colour={due.colour}>{due.label}</Tag>
          </div>
        </Card>

        <Card>
          {groups.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between gap-3 p-4"
            >
              <div className="flex items-center gap-2">
                <p className="text-meta font-semibold">{g.name}</p>
                <div className="flex -space-x-2">
                  {g.members.map((m) => (
                    <Avatar key={m.id} name={m.name} size="sm" />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-caption text-muted">{g.members.length}/4</p>
                <JoinGroupButton activityId={id} groupId={g.id} />
              </div>
            </div>
          ))}
        </Card>
      </div>
    );
  }

  // Screen 24: the student is in a group, so show its files and upload.
  const files = await getGroupFiles(myGroup.id);
  const due = dueTag(activity.dueAt);

  return (
    <div className="space-y-4">
      <PageHeader title={activity.title} backHref={`/activities/${id}`} />

      <p className="text-caption text-muted">
        {activity.course.name} · Group · {activity.course.code}
      </p>

      <Card>
        <div className="flex items-center justify-between gap-3 p-4">
          <div>
            <p className="text-caption text-muted">
              Due {formatDateTime(activity.dueAt)}
            </p>
            <p className="text-caption text-muted">One submission per group</p>
          </div>
          <div className="text-right">
            <p className="text-heading text-blue font-extrabold">
              {timeLeft(activity.dueAt)}
            </p>
            <p className="text-caption text-muted">left</p>
          </div>
        </div>
      </Card>

      <section className="space-y-2">
        <p className="text-meta font-bold">{myGroup.name}</p>
        <Card>
          {myGroup.members.map((m) => (
            <div key={m.id} className="flex items-center gap-3 p-3">
              <Avatar name={m.name} />
              <p className="text-meta flex-1 font-semibold">{m.name}</p>
            </div>
          ))}
        </Card>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-meta font-bold">Group files</p>
          <Tag colour={due.colour}>{due.label}</Tag>
        </div>

        {files.length === 0 ? (
          <p className="text-caption text-muted">No file uploaded yet.</p>
        ) : (
          <Card>
            {files.map((f) => (
              <div key={f.id} className="flex items-center gap-3 p-4">
                <FileIcon type={f.fileUrl ?? ""} />
                <div className="min-w-0 flex-1">
                  <p className="text-meta truncate font-semibold">
                    {f.fileUrl?.split("/").pop()}
                  </p>
                  <p className="text-caption text-muted">
                    Uploaded by {f.student.name} ·{" "}
                    {formatDateTime(f.submittedAt)}
                  </p>
                </div>
              </div>
            ))}
          </Card>
        )}

        <GroupUploadForm activityId={id} groupName={myGroup.name} />
      </section>
    </div>
  );
}
