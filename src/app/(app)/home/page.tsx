// Owner: Huey Lym · Design: screen 03 "Home"
import {
  IconBallBasketball,
  IconBell,
  IconCalendar,
  IconCar,
  IconChartBar,
  IconDownload,
  IconFileText,
  IconQrcode,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";

import { getHome } from "~/shared/data";
import { dueTag, formatDateTime } from "~/shared/dates";
import { Tag } from "~/shared/ui";

// Change these hrefs when the group's routes exist.
const QUICK = [
  { label: "Timetable", href: "/courses", Icon: IconCalendar },
  { label: "Results", href: "/results", Icon: IconChartBar },
  { label: "Courts", href: "/campus", Icon: IconBallBasketball },
  { label: "Sticker", href: "/campus", Icon: IconCar },
];

export default async function HomePage() {
  const h = await getHome();

  return (
    <div className="space-y-4 pb-6">
      <section
        className="relative rounded-b-card bg-blue bg-cover bg-center px-4 pb-6 pt-4 text-white"
        style={{ backgroundImage: "url('/images/home-banner.jpg')" }}
      >
        <div className="absolute inset-0 rounded-b-card bg-black/40" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <Image
              src="/images/uthm-one-logo-white.png"
              alt="UTHM One"
              width={120}
              height={32}
              priority
            />
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative flex size-10 items-center justify-center rounded-full bg-white/20"
            >
              <IconBell className="size-5" />
              {h.unread > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-red text-caption font-bold">
                  {h.unread}
                </span>
              )}
            </Link>
          </div>
          <h1 className="mt-16 text-heading font-extrabold">
            {h.greeting}, {h.firstName}
          </h1>
          <p className="text-meta">{h.dateLabel}</p>
        </div>
      </section>

      <div className="space-y-3 px-4">
        {h.quiz && (
          <div className="flex items-center justify-between rounded-card border border-blue/30 bg-blue/5 p-3">
            <div>
              <p className="text-caption font-bold text-blue">
                Quiz open · {h.quiz.minutesLeft} min left
              </p>
              <p className="text-body font-bold">{h.quiz.title}</p>
            </div>
            <Link
              href={`/quizzes/${h.quiz.id}`}
              className="rounded-button bg-blue px-4 py-2 text-caption font-bold text-white"
            >
              Start
            </Link>
          </div>
        )}

        {h.klass && (
          <div className="flex items-center justify-between rounded-card bg-blue p-4 text-white">
            <div>
              <p className="text-card-title font-extrabold">{h.klass.name}</p>
              <p className="text-meta">
                {h.klass.state === "now"
                  ? `Class now until ${h.klass.untilLabel} · ${h.klass.venue}`
                  : `Next class ${h.klass.startLabel} · ${h.klass.venue}`}
              </p>
            </div>
            {h.klass.state === "now" && (
              <Link
                href="/scan"
                className="flex size-14 flex-col items-center justify-center rounded-card bg-white text-blue"
              >
                <IconQrcode className="size-6" />
                <span className="text-caption font-bold">Scan</span>
              </Link>
            )}
          </div>
        )}

        <div className="grid grid-cols-4 gap-2">
          {QUICK.map(({ label, href, Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex flex-col items-center gap-1 rounded-button bg-soft py-2 text-caption font-bold"
            >
              <Icon className="size-5" />
              {label}
            </Link>
          ))}
        </div>

        {h.klass && h.materials.length > 0 && (
          <section className="space-y-2">
            <div className="flex justify-between">
              <h2 className="text-body font-bold">
                {h.klass.state === "now" ? "Materials for this class" : "Latest materials"}
              </h2>
              <Link href={`/courses/${h.klass.code}`} className="text-meta font-bold text-blue">
                All
              </Link>
            </div>
            {h.materials.map((m) => (
              <a key={m.id} href={m.url} className="flex items-center gap-3 py-1">
                <IconFileText className="size-8 shrink-0 text-red" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-meta font-bold">{m.title}</span>
                  <span className="block text-caption text-muted">
                    {m.kind.toUpperCase()} · Week {m.week}
                  </span>
                </span>
                <IconDownload className="size-5 text-muted" />
              </a>
            ))}
          </section>
        )}

        {h.due.length > 0 && (
          <section className="space-y-2">
            <div className="flex justify-between">
              <h2 className="text-body font-bold">Due soon</h2>
              <Link href="/courses" className="text-meta font-bold text-blue">
                Assignments
              </Link>
            </div>
            <ul className="divide-y divide-rule">
              {h.due.map((a) => {
                const tag = dueTag(a.dueAt);
                return (
                  <li key={a.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-meta font-bold">{a.title}</p>
                      <p className="text-caption text-muted">
                        {a.course.code} · {formatDateTime(a.dueAt)}
                      </p>
                    </div>
                    <Tag colour={tag.colour}>{tag.label}</Tag>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}