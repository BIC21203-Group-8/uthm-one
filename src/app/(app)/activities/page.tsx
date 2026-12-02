// Owner: Kai Teng · Design: screen 20 "All activities"
import Link from "next/link";

import { getMyActivities } from "~/shared/data";
import { dueTag, formatDateTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, SegmentedControl, Tag } from "~/shared/ui";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "individual", label: "Individual" },
  { value: "group", label: "Group" },
  { value: "quizzes", label: "Quizzes" },
];

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; filter?: string }>;
}) {
  const { tab = "todo", filter = "all" } = await searchParams;
  const activities = await getMyActivities();

  // Filter chip (All / Individual / Group / Quizzes)
  const byFilter = activities.filter((a) => {
    if (filter === "individual") return !a.isGroup;
    if (filter === "group") return a.isGroup;
    if (filter === "quizzes") return a.kind === "quiz";
    return true;
  });

  // Tabs: To do (not submitted), Submitted (submitted, not graded), Graded (has a score)
  const todoList = byFilter.filter((a) => a.submissions.length === 0);
  const submittedList = byFilter.filter(
    (a) => a.submissions.length > 0 && a.submissions[0]!.score === null,
  );
  const gradedList = byFilter.filter(
    (a) => a.submissions.length > 0 && a.submissions[0]!.score !== null,
  );

  const lists = {
    todo: todoList,
    submitted: submittedList,
    graded: gradedList,
  };
  const shown = lists[tab as keyof typeof lists] ?? todoList;

  // Keep the chosen tab when a chip is clicked, and the chosen chip when a tab is clicked
  const chipHref = (value: string) => `?tab=${tab}&filter=${value}`;
  const tabHref = (value: string) => `?tab=${value}&filter=${filter}`;

  return (
    <div className="space-y-5">
      <PageHeader title="Activities" />

      <SegmentedControl
        value={tab}
        options={[
          {
            value: "todo",
            label: "To do",
            count: todoList.length,
            href: tabHref("todo"),
          },
          {
            value: "submitted",
            label: "Submitted",
            count: submittedList.length,
            href: tabHref("submitted"),
          },
          {
            value: "graded",
            label: "Graded",
            count: gradedList.length,
            href: tabHref("graded"),
          },
        ]}
      />

      <div className="flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={chipHref(f.value)}
            className={`text-caption rounded-field shrink-0 border px-3 py-1.5 font-bold ${
              filter === f.value
                ? "bg-blue border-blue text-white"
                : "border-rule text-muted bg-white"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {shown.map((a) => {
          const due = dueTag(a.dueAt);
          return (
            <Link key={a.id} href={`/activities/${a.id}`} className="block">
              <Card>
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
                  <Tag colour={due.colour}>{due.label}</Tag>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
