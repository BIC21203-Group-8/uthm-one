// Owner: Huey Lym · Design: screen 04 "Notifications"
import {
  IconBook,
  IconCar,
  IconFileText,
  IconMessage,
  IconSpeakerphone,
  IconWorld,
} from "@tabler/icons-react";
import Link from "next/link";

import { getNotifications, getUnreadNotificationCount, type NotificationItem } from "~/shared/data";
import { timeAgo } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { SegmentedControl } from "~/shared/ui";

import { MarkAllReadButton } from "./_components/MarkAllReadButton";

type Props = { searchParams: Promise<{ tab?: string }> };

const TABS = [
  { value: "all", label: "All" },
  { value: "courses", label: "Courses" },
  { value: "university", label: "University" },
];

const ICONS = {
  exam: IconSpeakerphone,
  material: IconBook,
  activity: IconFileText,
  post: IconMessage,
  booking: IconWorld,
  sticker: IconCar,
};

export default async function NotificationsPage({ searchParams }: Props) {
  const { tab: rawTab } = await searchParams;
  const tab = TABS.find((t) => t.value === rawTab)?.value ?? "all";
  const [all, unread] = await Promise.all([
    getNotifications(),
    getUnreadNotificationCount(),
  ]);
  const shown = tab === "all" ? all : all.filter((i) => i.group === tab);

  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const today = shown.filter((i) => i.createdAt.getTime() >= dayAgo);
  const earlier = shown.filter((i) => i.createdAt.getTime() < dayAgo);

  return (
    <div className="space-y-3">
      <PageHeader
        title="Notifications"
        backHref="/home"
        right={<MarkAllReadButton disabled={unread === 0} />}
      />

      <div className="sticky top-13 z-10 -mx-4 -mt-4 mb-0 bg-white px-4 pt-4">
        <SegmentedControl
          value={tab}
          options={TABS.map((t) => ({ ...t, href: `?tab=${t.value}` }))}
        />
        {/* Rows fade out under the tabs instead of being sliced at their edge. */}
        <div className="from-white pointer-events-none absolute inset-x-0 top-full h-6 bg-linear-to-b to-transparent" />
      </div>

      <div className="space-y-3 pt-6">
        {shown.length === 0 && (
          <p className="text-meta text-muted">No notifications yet.</p>
        )}

        <Section title="Today" items={today} />
        <Section title="Earlier" items={earlier} />
      </div>
    </div>
  );
}

function Section({ title, items }: { title: string; items: NotificationItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-caption font-bold text-muted">{title}</h2>
      <ul className="divide-y divide-rule">
        {items.map((i) => {
          const Icon = ICONS[i.icon];
          const urgent = i.icon === "exam";
          return (
            <li key={i.id}>
              <Link href={`/notifications/${i.id}`} className="flex gap-3 py-3">
                <span
                  className={
                    urgent
                      ? "flex size-10 shrink-0 items-center justify-center rounded-full bg-red/10 text-red"
                      : "flex size-10 shrink-0 items-center justify-center rounded-full bg-soft text-blue"
                  }
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex justify-between gap-2">
                    <span className="text-body font-bold">{i.title}</span>
                    <span className="shrink-0 text-caption font-bold text-blue">
                      {timeAgo(i.createdAt)}
                    </span>
                  </span>
                  <span className="line-clamp-2 block text-meta text-muted">{i.summary}</span>
                  <span className="block text-caption text-muted">{i.source}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}