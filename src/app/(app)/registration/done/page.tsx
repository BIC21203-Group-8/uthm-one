// Owner: Jia Hong · Design: screen 19 "Registration · done"
import { IconCheck, IconX } from "@tabler/icons-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getRegistrationOptions } from "~/shared/data";

import { getT } from "~/shared/i18n/server";
const STRIPES = [
  "bg-blue-soft",
  "bg-green-soft",
  "bg-amber-soft",
  "bg-purple-soft",
  "bg-red-soft",
];

export default async function RegistrationDonePage() {
  const t = await getT();

  const data = await getRegistrationOptions();
  // Nothing saved yet (opened from a bookmark or the back button): don't say "You're registered".
  if (data.registered.length === 0) redirect("/registration");
  const credits = data.registered.reduce(
    (sum, course) => sum + course.credits,
    0,
  );
  const timetableHref = data.registered.length
    ? `/registration/timetable?courses=${encodeURIComponent(data.registered.map((course) => course.courseId).join(","))}`
    : "/registration";

  return (
    <div
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col"
    >
      <header className="mb-5 flex items-center gap-3">
        <Link
          href="/home"
          aria-label={t("Close")}
          className="bg-soft flex size-9 items-center justify-center rounded-full"
        >
          <IconX className="size-5" />
        </Link>
        <h1 className="text-card-title flex-1 font-extrabold">
          {t("Course registration")}
        </h1>
        <span className="text-caption text-muted">{t("Step 3 of 3")}</span>
      </header>
      <div className="mb-7 flex flex-col items-center text-center">
        <span className="pop-in bg-green-soft text-green mb-3 flex size-20 items-center justify-center rounded-full">
          <IconCheck className="size-10" stroke={2.5} />
        </span>
        <h2 className="text-heading font-extrabold">
          {t("You’re registered")}
        </h2>
        <p className="text-caption text-muted mt-1">
          {data.session} · {data.registered.length} {t("courses ·")} {credits}{" "}
          {t("credits")}
        </p>
      </div>
      {data.registered.length ? (
        <ul className="divide-rule flex-1 divide-y">
          {data.registered.map((course, index) => (
            <li
              key={course.sectionId}
              className="flex min-h-[58px] items-center gap-3 py-2"
            >
              <span
                className={`h-9 w-2 shrink-0 rounded-full ${STRIPES[index % STRIPES.length]}`}
              />
              <span className="min-w-0 flex-1">
                <span className="text-caption block truncate font-bold">
                  {course.name}
                </span>
                <span className="text-caption text-muted block">
                  {course.code} {t("· Sec")} {course.sectionNumber}
                </span>
              </span>
              <span className="text-caption text-muted shrink-0">
                {course.credits} {t("cr")}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-caption text-muted flex-1 text-center">
          {t("No registrations are saved for this semester yet.")}
        </p>
      )}
      <div className="flex gap-2 pb-2">
        <Link
          href={timetableHref}
          className="bg-soft text-caption rounded-button text-ink flex h-11 flex-1 items-center justify-center font-bold"
        >
          {t("View timetable")}
        </Link>
        <Link
          href="/home"
          className="bg-blue text-caption rounded-button flex h-11 flex-1 items-center justify-center font-bold text-white"
        >
          {t("Done")}
        </Link>
      </div>
    </div>
  );
}
