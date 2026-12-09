// Owner: Kai Teng · Design: screen 20 "All activities"
import {
  IconFileText,
  IconListCheck,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";

import {
  getMyActivities,
  type ActivityItem,
  type ActivityTab,
} from "~/shared/data";
import { daysFromToday } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { EmptyState, SegmentedControl } from "~/shared/ui";
import { ActivityCard } from "./_components/ActivityCard";
import { FilterChips } from "./_components/FilterChips";

import { getT } from "~/shared/i18n/server";
const TABS: { value: ActivityTab; label: string }[] = [
  { value: "todo", label: "To do" },
  { value: "submitted", label: "Submitted" },
  { value: "graded", label: "Graded" },
];

const FILTERS = [
  { value: "all", label: "All", icon: null },
  { value: "individual", label: "Individual", icon: IconUser },
  { value: "group", label: "Group", icon: IconUsers },
  { value: "quiz", label: "Quizzes", icon: IconFileText },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

const EMPTY: Record<ActivityTab, string> = {
  todo: "Nothing to do. You're all caught up.",
  submitted: "Nothing waiting to be graded.",
  graded: "Nothing graded yet.",
};

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; filter?: string }>;
}) {
  const t = await getT();

  const params = await searchParams;
  const tab = TABS.find((x) => x.value === params.tab)?.value ?? "todo";
  const filter: Filter =
    FILTERS.find((f) => f.value === params.filter)?.value ?? "all";

  const all = await getMyActivities();
  const filtered = all.filter((a) => filter === "all" || a.type === filter);
  const inTab = (tabValue: ActivityTab) =>
    filtered.filter((a) => a.tab === tabValue);
  const shown = inTab(tab);
  // Submitted and Graded: most recently handed in first
  if (tab !== "todo") {
    const at = (a: ActivityItem) => (a.submittedAt ?? a.dueAt).getTime();
    shown.sort((a, b) => at(b) - at(a));
  }

  // Keep the filter when the tab changes, and the tab when the filter changes
  const href = (tabValue: string, f: string) =>
    `?tab=${tabValue}${f === "all" ? "" : `&filter=${f}`}`;

  return (
    <>
      <PageHeader title={t("Activities")} backHref="/home" />

      <div data-wide className="space-y-4">
        <SegmentedControl
          value={tab}
          options={TABS.map((x) => ({
            value: x.value,
            label: t(x.label),
            count: x.value === "todo" ? inTab("todo").length : undefined, // only "To do · 5" (screen 20)
            href: href(x.value, filter),
          }))}
        />

        <FilterChips
          value={filter}
          chips={FILTERS.map((f) => ({
            value: f.value,
            label: t(f.label),
            icon: f.icon && <f.icon className="size-4" />,
            href: href(tab, f.value),
          }))}
        />

        {shown.length === 0 ? (
          <EmptyState
            icon={<IconListCheck className="size-6" />}
            title={t(EMPTY[tab])}
          />
        ) : tab === "todo" ? (
          sections(shown).map(([title, items]) => (
            <section key={title} className="space-y-2.5">
              <h2 className="text-meta font-bold">{t(title)}</h2>
              <div className="space-y-2.5 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
                {items.map((a) => (
                  <ActivityCard key={a.id} item={a} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="space-y-2.5 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
            {shown.map((a) => (
              <ActivityCard key={a.id} item={a} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// To do, grouped as on screen 20: Overdue, Today, This week, Later.
function sections(items: ActivityItem[]) {
  const now = new Date();
  const groups: [string, ActivityItem[]][] = [
    ["Overdue", []],
    ["Today", []],
    ["This week", []],
    ["Later", []],
  ];
  for (const a of items) {
    const days = daysFromToday(a.dueAt, now);
    const i = a.dueAt < now ? 0 : days === 0 ? 1 : days < 7 ? 2 : 3;
    groups[i]![1].push(a);
  }
  return groups.filter(([, list]) => list.length > 0);
}
