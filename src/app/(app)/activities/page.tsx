// Owner: Kai Teng · Design: screen 20 "All activities"
import {
  IconFileText,
  IconListCheck,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import Link from "next/link";

import {
  getMyActivities,
  type ActivityItem,
  type ActivityTab,
} from "~/shared/data";
import { daysFromToday } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { EmptyState, SegmentedControl } from "~/shared/ui";
import { ActivityCard } from "./_components/ActivityCard";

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
  const params = await searchParams;
  const tab = TABS.find((t) => t.value === params.tab)?.value ?? "todo";
  const filter: Filter =
    FILTERS.find((f) => f.value === params.filter)?.value ?? "all";

  const all = await getMyActivities();
  const filtered = all.filter((a) => filter === "all" || a.type === filter);
  const inTab = (t: ActivityTab) => filtered.filter((a) => a.tab === t);
  const shown = inTab(tab);
  // Submitted and Graded: most recently handed in first
  if (tab !== "todo") {
    const at = (a: ActivityItem) => (a.submittedAt ?? a.dueAt).getTime();
    shown.sort((a, b) => at(b) - at(a));
  }

  // Keep the filter when the tab changes, and the tab when the filter changes
  const href = (t: string, f: string) =>
    `?tab=${t}${f === "all" ? "" : `&filter=${f}`}`;

  return (
    <>
      <PageHeader title="Activities" backHref="/home" />

      <div className="space-y-4">
        <SegmentedControl
          value={tab}
          options={TABS.map((t) => ({
            value: t.value,
            label: t.label,
            count: t.value === "todo" ? inTab("todo").length : undefined, // only "To do · 5" (screen 20)
            href: href(t.value, filter),
          }))}
        />

        <nav
          aria-label="Filter"
          className="-mx-4 flex gap-1.5 overflow-x-auto px-4"
        >
          {FILTERS.map((f) => (
            <Link
              key={f.value}
              href={href(tab, f.value)}
              replace
              scroll={false}
              aria-current={filter === f.value ? "page" : undefined}
              className={`text-caption flex h-9 shrink-0 items-center gap-1 rounded-full border px-3 font-bold ${
                filter === f.value
                  ? "border-blue-rule bg-blue-soft text-blue"
                  : "border-rule text-ink bg-white"
              }`}
            >
              {f.icon && <f.icon className="size-4" />}
              {f.label}
            </Link>
          ))}
        </nav>

        {shown.length === 0 ? (
          <EmptyState
            icon={<IconListCheck className="size-6" />}
            title={EMPTY[tab]}
          />
        ) : tab === "todo" ? (
          sections(shown).map(([title, items]) => (
            <section key={title} className="space-y-2.5">
              <h2 className="text-meta font-bold">{title}</h2>
              {items.map((a) => (
                <ActivityCard key={a.id} item={a} />
              ))}
            </section>
          ))
        ) : (
          <div className="space-y-2.5">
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
