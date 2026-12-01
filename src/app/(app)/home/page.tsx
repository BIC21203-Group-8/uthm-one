// Owner: Huey Lym · Design: screen 03 "Home"
import {
  IconBallBasketball,
  IconCalendar,
  IconCar,
  IconChartBar,
  IconClipboardText,
  IconDownload,
  IconQrcode,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";

import { getHome } from "~/shared/data";
import { dueTag, formatDateTime } from "~/shared/dates";
import { BellButton, FileIcon, Tag } from "~/shared/ui";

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
    <div className="pb-6">
      <section
        className="bg-blue relative -mx-4 -mt-3 flex min-h-70 flex-col bg-cover bg-center text-white"
        style={{ backgroundImage: "url('/images/home-banner.jpg')" }}
      >
        <div className="absolute inset-0 bg-linear-to-b from-black/55 via-black/20 to-black/50" />
        <div className="relative flex flex-1 flex-col px-5 pt-6 pb-14">
          <div className="flex items-center justify-between">
            <Image
              src="/images/uthm-one-logo-white.png"
              alt="UTHM One"
              width={178}
              height={40}
              priority
            />
            <BellButton count={h.unread} onPhoto />
          </div>
          <div className="mt-auto pt-16">
            <h1 className="text-page-title font-extrabold">
              {h.greeting}, {h.firstName}
            </h1>
            <p className="text-meta mt-1 text-white/85">{h.dateLabel}</p>
          </div>
        </div>
      </section>

      <div className="relative z-10 -mx-4 -mt-6 space-y-5 rounded-t-3xl bg-white px-5 pt-6 pb-3">
        {h.quiz && (
          <div className="rounded-card border-blue/20 flex items-center gap-3 border p-3.5">
            <IconClipboardText className="text-blue size-6 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-caption text-blue font-bold">
                Quiz open · {h.quiz.minutesLeft} min left
              </p>
              <p className="text-meta truncate font-bold">{h.quiz.title}</p>
            </div>
            <Link
              href={`/quizzes/${h.quiz.id}`}
              className="bg-blue text-caption rounded-full px-5 py-2 font-bold text-white"
            >
              Start
            </Link>
          </div>
        )}

        {h.klass && (
          <div className="rounded-card bg-blue flex items-center justify-between gap-3 p-4 text-white">
            <div className="min-w-0">
              <p className="text-card-title font-extrabold">{h.klass.name}</p>
              <p className="text-meta text-white/85">
                {h.klass.state === "now"
                  ? `Class now until ${h.klass.untilLabel} · ${h.klass.venue}`
                  : `Next class ${h.klass.startLabel} · ${h.klass.venue}`}
              </p>
            </div>
            {h.klass.state === "now" && (
              <Link
                href="/scan"
                className="rounded-card text-blue flex size-18 shrink-0 flex-col items-center justify-center gap-1 bg-white"
              >
                <IconQrcode className="size-7" />
                <span className="text-caption font-bold">Scan</span>
              </Link>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          {QUICK.map(({ label, href, Icon }) => (
            <Link
              key={label}
              href={href}
              className="bg-soft rounded-button text-caption flex items-center gap-1.5 px-1.5 py-2.5 font-bold"
            >
              <Icon className="size-4 shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
            </Link>
          ))}
        </div>

        {h.klass && h.materials.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-body font-bold">
                {h.klass.state === "now"
                  ? "Materials for this class"
                  : "Latest materials"}
              </h2>
              <Link
                href={`/courses/${h.klass.code}`}
                className="text-meta text-blue font-bold"
              >
                All
              </Link>
            </div>
            {h.materials.map((m) => (
              <a key={m.id} href={m.url} className="flex items-center gap-3">
                <FileIcon type={m.kind} />
                <span className="min-w-0 flex-1">
                  <span className="text-meta block truncate font-bold">
                    {m.title}
                  </span>
                  <span className="text-caption text-muted block">
                    {m.kind.toUpperCase()} · Week {m.week}
                  </span>
                </span>
                <span className="bg-soft text-blue flex size-9 shrink-0 items-center justify-center rounded-full">
                  <IconDownload className="size-5" />
                </span>
              </a>
            ))}
          </section>
        )}

        {h.due.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-body font-bold">Due soon</h2>
              <Link href="/courses" className="text-meta text-blue font-bold">
                Assignments
              </Link>
            </div>
            <ul className="divide-rule divide-y">
              {h.due.map((a) => {
                const tag = dueTag(a.dueAt);
                return (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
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
