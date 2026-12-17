import {
  IconBallBasketball,
  IconCalendar,
  IconCar,
  IconChartBar,
  IconDownload,
  IconPlayerPlay,
  IconQrcode,
} from "@tabler/icons-react";
import Link from "next/link";

import { getHome } from "~/shared/data";
import { dueTag, formatDateTime } from "~/shared/dates";
import { FileIcon, fileLabel, fileSize, Tag } from "~/shared/ui";
import { materialDownloadUrl } from "~/shared/files";
import { venue } from "~/shared/venue";

import { OpenQuizzes } from "./OpenQuizzes";

import { getT } from "~/shared/i18n/server";
// Change these hrefs when the group's routes exist.
const QUICK = [
  { label: "Timetable", href: "/courses", Icon: IconCalendar },
  { label: "Results", href: "/results", Icon: IconChartBar },
  { label: "Courts", href: "/campus", Icon: IconBallBasketball },
  { label: "Sticker", href: "/campus", Icon: IconCar },
];

// Everything on the white sheet under the photo. Streams in after the header (see page.tsx).
export async function HomeContent() {
  const t = await getT();

  const h = await getHome();

  return (
    // Desktop: two columns, today on the left and materials and deadlines on the right.
    <div className="space-y-5 md:grid md:grid-cols-2 md:items-start md:space-y-0 md:gap-x-8 md:gap-y-6">
      <div className="space-y-5">
        <OpenQuizzes quizzes={h.quizzes} />

        {h.klass && (
          <div className="rounded-card bg-blue flex items-center justify-between gap-3 p-4 text-white md:p-6">
            <div className="min-w-0">
              <p className="text-card-title font-extrabold">{h.klass.name}</p>
              <p className="text-meta text-white/85">
                {h.klass.state === "now"
                  ? t("Class now until {untilLabel} · {venue}", {
                      untilLabel: h.klass.untilLabel,
                      venue: venue(h.klass.venue),
                    })
                  : t("Next class {startLabel} · {venue}", {
                      startLabel: h.klass.startLabel,
                      venue: venue(h.klass.venue),
                    })}
              </p>
            </div>
            {h.klass.state === "now" && (
              <Link
                href="/scan"
                className="rounded-card text-blue flex size-18 shrink-0 flex-col items-center justify-center gap-1 bg-white"
              >
                <IconQrcode className="size-7" />
                <span className="text-caption font-bold">{t("Scan")}</span>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Phone: four small tiles in a row, icon over label. Tablet and desktop: wider tiles across the top. */}
      <div className="grid grid-cols-4 gap-2 md:order-first md:col-span-2 md:gap-3">
        {QUICK.map(({ label, href, Icon }) => (
          <Link
            key={label}
            href={href}
            className="bg-soft rounded-button text-caption md:rounded-card md:text-meta md:hover:bg-blue-soft flex min-w-0 flex-col items-center gap-1 px-1 py-2.5 text-center font-bold md:flex-row md:gap-3 md:px-4 md:py-3.5 md:text-left"
          >
            <Icon className="text-blue size-5 shrink-0 md:size-7" />
            <span className="max-w-full leading-tight md:whitespace-nowrap">
              {t(label)}
            </span>
          </Link>
        ))}
      </div>

      <div className="space-y-5 md:contents">
        {h.klass && h.materials.length > 0 && (
          <section className="md:rounded-card md:border-rule space-y-3 md:col-start-2 md:row-span-2 md:row-start-2 md:border md:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-body font-bold">
                {h.klass.state === "now"
                  ? t("Materials for this class")
                  : t("Latest materials")}
              </h2>
              <Link
                href={`/courses/${h.klass.code}`}
                className="text-meta text-blue font-bold"
              >
                {t("All")}
              </Link>
            </div>
            {h.materials.map((m) => (
              // a recording opens its player page (screen 11), a web link opens in a new tab,
              // other files download
              <a
                key={m.id}
                href={
                  m.kind === "video"
                    ? `/materials/${m.id}`
                    : m.kind === "link"
                      ? m.url
                      : materialDownloadUrl(m.id)
                }
                {...(m.kind === "link"
                  ? { target: "_blank", rel: "noreferrer" }
                  : m.kind !== "video" && { download: "" })}
                className="flex items-center gap-3"
              >
                <FileIcon type={m.kind} />
                <span className="min-w-0 flex-1">
                  <span className="text-meta block truncate font-bold">
                    {m.title}
                  </span>
                  <span className="text-caption text-muted block">
                    {[
                      fileLabel(m.kind),
                      m.sizeBytes != null && fileSize(m.sizeBytes),
                      t("Week {week}", { week: m.week }),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <span className="bg-soft text-blue flex size-9 shrink-0 items-center justify-center rounded-full">
                  {m.kind === "video" ? (
                    <IconPlayerPlay className="size-4 fill-current" />
                  ) : (
                    <IconDownload className="size-5" />
                  )}
                </span>
              </a>
            ))}
          </section>
        )}

        {/* Always shown: "Assignments" is the way into the Activities list (screen 20). */}
        <section className="md:rounded-card md:border-rule space-y-3 md:col-start-1 md:border md:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-body font-bold">{t("Due soon")}</h2>
            <Link href="/activities" className="text-meta text-blue font-bold">
              {t("Assignments")}
            </Link>
          </div>
          {h.due.length === 0 ? (
            <p className="text-meta text-muted">
              {t("Nothing due. You're all caught up.")}
            </p>
          ) : (
            <ul className="divide-rule divide-y">
              {h.due.map((a) => {
                const tag = dueTag(a.dueAt);
                return (
                  <li key={a.id} className="py-3 first:pt-0">
                    <Link
                      href={`/activities/${a.id}`}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-meta font-bold">{a.title}</p>
                        <p className="text-caption text-muted">
                          {a.course.code} · {t.date(formatDateTime(a.dueAt))}
                        </p>
                      </div>
                      <Tag colour={tag.colour}>{t.date(tag.label)}</Tag>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
