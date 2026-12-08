// Owner: Kai Teng · Design: screen 21 "Course · activities"
import { IconListCheck } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { ActivityCard } from "~/app/(app)/activities/_components/ActivityCard";
import type { CourseTabPageProps } from "~/shared/course-tabs";
import { getCourse, getMyActivities, type ActivityItem } from "~/shared/data";
import { EmptyState, SegmentedControl } from "~/shared/ui";

import { getT } from "~/shared/i18n/server";
export default async function ActivitiesTab({
  params,
  searchParams,
}: CourseTabPageProps & { searchParams: Promise<{ type?: string }> }) {
  const t = await getT();

  const { code } = await params;
  const course = await getCourse(code);
  if (!course) notFound();

  const type = (await searchParams).type === "group" ? "group" : "individual";
  const all = await getMyActivities(course.id);
  const count = (type: string) => all.filter((a) => a.type === type).length;
  const shown = all.filter((a) => a.type === type);

  // Open: still due. Closed: past the due date or graded, most recent first.
  const now = new Date();
  const isOpen = (a: ActivityItem) => a.dueAt > now && a.tab !== "graded";
  const open = shown.filter(isOpen);
  const closed = shown.filter((a) => !isOpen(a)).reverse();

  return (
    <div className="space-y-5">
      <SegmentedControl
        value={type}
        options={[
          {
            value: "individual",
            label: t("Individual"),
            count: count("individual"),
            href: "?type=individual",
          },
          {
            value: "group",
            label: t("Group"),
            count: count("group"),
            href: "?type=group",
          },
        ]}
      />

      {shown.length === 0 && (
        <EmptyState
          icon={<IconListCheck className="size-6" />}
          title={t("No {type} activities yet", { type })}
        />
      )}

      <Section title={t("Open")} items={open} />
      <Section title={t("Closed")} items={closed} />
    </div>
  );
}

function Section({ title, items }: { title: string; items: ActivityItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-2.5">
      <h2 className="text-body font-bold">{title}</h2>
      <div className="space-y-2.5 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
        {items.map((a) => (
          <ActivityCard key={a.id} item={a} context="course" />
        ))}
      </div>
    </section>
  );
}
