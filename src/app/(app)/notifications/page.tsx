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

import {
  getNotifications,
  getUnreadNotificationCount,
  type NotificationItem,
} from "~/shared/data";
import { timeAgo } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { SegmentedControl } from "~/shared/ui";

import { MarkAllReadButton } from "./_components/MarkAllReadButton";

import { getT } from "~/shared/i18n/server";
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
  const t = await getT();

  const { tab: rawTab } = await searchParams;
  const tab = TABS.find((x) => x.value === rawTab)?.value ?? "all";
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
        title={t("Notifications")}
        backHref="/home"
        right={<MarkAllReadButton disabled={unread === 0} />}
      />

      <div className="sticky top-13 z-10 -mx-4 -mt-4 mb-0 bg-white px-4 pt-4">
        <SegmentedControl
          value={tab}
          options={TABS.map((x) => ({
            ...x,
            label: t(x.label),
            href: `?tab=${x.value}`,
          }))}
        />
        {/* Rows fade out under the tabs instead of being sliced at their edge. */}
        <div className="pointer-events-none absolute inset-x-0 top-full h-6 bg-linear-to-b from-white to-transparent" />
      </div>

      <div className="space-y-3 pt-6">
        {shown.length === 0 && (
          <p className="text-meta text-muted">{t("No notifications yet.")}</p>
        )}

        <Section title={t("Today")} items={today} />
        <Section title={t("Earlier")} items={earlier} />
      </div>
    </div>
  );
}

function Section({
  title,
  items,
}: {
  title: string;
  items: NotificationItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-caption text-muted font-bold">{title}</h2>
      <ul className="divide-rule divide-y">
        {items.map((i) => {
          const Icon = ICONS[i.icon];
          const urgent = i.icon === "exam";
          return (
            <li key={i.id}>
              <Link href={`/notifications/${i.id}`} className="flex gap-3 py-3">
                <span
                  className={
                    urgent
                      ? "bg-red/10 text-red flex size-10 shrink-0 items-center justify-center rounded-full"
                      : "bg-soft text-blue flex size-10 shrink-0 items-center justify-center rounded-full"
                  }
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex justify-between gap-2">
                    <span className="text-body font-bold">{i.title}</span>
                    <span className="text-caption text-blue shrink-0 font-bold">
                      {timeAgo(i.createdAt)}
                    </span>
                  </span>
                  <span className="text-meta text-muted line-clamp-2 block">
                    {i.summary}
                  </span>
                  <span className="text-caption text-muted block">
                    {i.source}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
