// Owner: Jia Hong · Design: screen 16 "Attendance recorded"
import { IconCheck } from "@tabler/icons-react";
import Link from "next/link";

export default async function AttendanceRecordedPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; code?: string; section?: string }>;
}) {
  const { course, code, section } = await searchParams;
  return (
    <section className="flex min-h-[calc(100dvh-7rem)] flex-col pt-12">
      <div className="flex flex-1 flex-col items-center">
        <span className="mb-5 flex size-20 items-center justify-center rounded-full bg-green-soft text-green">
          <IconCheck className="size-10" stroke={2.5} />
        </span>
        <h1 className="text-heading text-center font-extrabold">Attendance recorded</h1>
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

        <dl className="border-rule mt-6 w-full divide-y rounded-card border px-4">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <dt className="text-caption text-muted">Course</dt>
            <dd className="text-caption text-right font-bold">{course ?? "Attendance"}</dd>
          </div>
          <div className="flex min-h-11 items-center justify-between gap-4">
            <dt className="text-caption text-muted">Section</dt>
            <dd className="text-caption text-right font-bold">
              {code ? `${code} · Sec ${section ?? "—"}` : "—"}
            </dd>
          </div>
        </dl>
      </div>
      <div className="flex gap-2 pb-2">
        <Link href={code ? `/courses/${encodeURIComponent(code)}` : "/courses"} className="bg-soft text-caption flex h-11 flex-1 items-center justify-center rounded-button font-bold text-ink">
          Open course
        </Link>
        <Link href="/home" className="bg-blue text-caption flex h-11 flex-1 items-center justify-center rounded-button font-bold text-white">
          Done
        </Link>
      </div>
    </section>
  );
}
