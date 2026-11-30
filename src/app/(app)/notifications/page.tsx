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

import { getNotifications, type NotificationItem } from "~/shared/data";
import { timeAgo } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";

type Props = { searchParams: Promise<{ tab?: string }> };

const TABS = [
  { key: "all", label: "All" },
  { key: "courses", label: "Courses" },
  { key: "university", label: "University" },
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
  const { tab = "all" } = await searchParams;
  const all = await getNotifications();
  const shown = tab === "all" ? all : all.filter((i) => i.group === tab);

  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const today = shown.filter((i) => i.createdAt.getTime() >= dayAgo);
  const earlier = shown.filter((i) => i.createdAt.getTime() < dayAgo);

  return (
    <div className="space-y-3">
      <PageHeader title="Notifications" backHref="/home" />

      <div className="flex gap-2 px-4">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/notifications?tab=${t.key}`}
            className={
              tab === t.key
                ? "rounded-full bg-blue px-4 py-2 text-caption text-white"
                : "rounded-full bg-soft px-4 py-2 text-caption text-muted"
            }
          >
            {t.label}
          </Link>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="px-4 text-meta text-muted">No notifications yet.</p>
      )}

      <Section title="Today" items={today} />
      <Section title="Earlier" items={earlier} />
    </div>
  );
}

function Section({ title, items }: { title: string; items: NotificationItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-2 px-4">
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