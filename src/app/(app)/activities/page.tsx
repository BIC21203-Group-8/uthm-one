// Owner: Kai Teng · Design: screen 20 "All activities"
import { getMyActivities } from "~/shared/data";
import { dueTag, formatDateTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, Tag } from "~/shared/ui";

export default async function ActivitiesPage() {
  const activities = await getMyActivities();

  const weekEnd = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const dueSoon = activities.filter(
    (a) => a.dueAt && new Date(a.dueAt) < weekEnd,
  );
  const later = activities.filter(
    (a) => !a.dueAt || new Date(a.dueAt) >= weekEnd,
  );

  return (
    <div className="space-y-5">
      <PageHeader title="Activities" />

      <section>
        <p className="text-caption text-muted font-bold tracking-wide">
          DUE SOON
        </p>
        <div className="mt-2 space-y-3">
          {dueSoon.map((a) => {
            const due = dueTag(a.dueAt);
            const submitted = a.submissions.length > 0;
            return (
              <Card key={a.id}>
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-card-title font-extrabold">{a.title}</p>
                    <p className="text-meta text-muted">
                      {a.kind} · {a.course.code}
                    </p>
                    <p className="text-caption text-muted">
                      Due {formatDateTime(a.dueAt)}
                    </p>
                  </div>
                  {submitted ? (
                    <Tag colour="green">Submitted</Tag>
                  ) : (
                    <Tag colour={due.colour}>{due.label}</Tag>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {later.length > 0 && (
        <section>
          <p className="text-caption text-muted font-bold tracking-wide">
            LATER
          </p>
          <div className="mt-2 space-y-3">
            {later.map((a) => {
              const submitted = a.submissions.length > 0;
              return (
                <Card key={a.id}>
                  <div className="flex items-start justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="text-card-title font-extrabold">
                        {a.title}
                      </p>
                      <p className="text-meta text-muted">
                        {a.kind} · Due {formatDateTime(a.dueAt)}
                      </p>
                    </div>
                    {submitted && <Tag colour="green">Submitted</Tag>}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
