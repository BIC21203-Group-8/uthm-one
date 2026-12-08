// Owner: Jia Hong · Design: screen 16 "Attendance recorded"
import { IconCheck } from "@tabler/icons-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getT } from "~/shared/i18n/server";
export default async function AttendanceRecordedPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; code?: string; section?: string }>;
}) {
  const t = await getT();

  const { course, code, section } = await searchParams;
  // Only reached straight after a scan, which passes the course. Without it there's nothing to confirm.
  if (!course && !code) redirect("/scan");
  return (
    <section className="flex min-h-[calc(100dvh-7rem)] flex-col pt-12">
      <div className="flex flex-1 flex-col items-center">
        <span className="pop-in bg-green-soft text-green mb-5 flex size-20 items-center justify-center rounded-full">
          <IconCheck className="size-10" stroke={2.5} />
        </span>
        <h1 className="text-heading text-center font-extrabold">
          {t("Attendance recorded")}
        </h1>
        <p className="text-caption text-muted mt-1">
          {new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Kuala_Lumpur",
            weekday: "short",
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
          }).format(new Date())}
        </p>

        <dl className="border-rule rounded-card divide-rule mt-6 w-full divide-y border px-4">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <dt className="text-caption text-muted">{t("Course")}</dt>
            <dd className="text-caption text-right font-bold">
              {course ?? t("Attendance")}
            </dd>
          </div>
          <div className="flex min-h-11 items-center justify-between gap-4">
            <dt className="text-caption text-muted">{t("Section")}</dt>
            <dd className="text-caption text-right font-bold">
              {code
                ? t("{code} · Sec {v1}", { code, v1: section ?? "—" })
                : "—"}
            </dd>
          </div>
        </dl>
      </div>
      <div className="flex gap-2 pb-2">
        <Link
          href={code ? `/courses/${encodeURIComponent(code)}` : "/courses"}
          className="bg-soft text-caption rounded-button text-ink flex h-11 flex-1 items-center justify-center font-bold"
        >
          {t("Open course")}
        </Link>
        <Link
          href="/home"
          className="bg-blue text-caption rounded-button flex h-11 flex-1 items-center justify-center font-bold text-white"
        >
          {t("Done")}
        </Link>
      </div>
    </section>
  );
}
