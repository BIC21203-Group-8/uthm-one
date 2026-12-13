// Owner: Edmund · Design: screen 13 "Results"
import { IconChevronDown, IconDownload } from "@tabler/icons-react";
import Link from "next/link";

import { getMyEnrollments } from "~/shared/data";
import { formatDate } from "~/shared/dates";
import {
  coursework,
  courseworkPercent,
  gpa,
  gradeFor,
  sessionOrder,
} from "~/shared/grades";
import { PageHeader } from "~/shared/layout/PageHeader";
import type { MyEnrollment } from "~/shared/types";
import { CourseBadge, ProgressBar, Tag, courseColour } from "~/shared/ui";

import { getT } from "~/shared/i18n/server";
const CREDITS_TO_GRADUATE = 128;

export default async function ResultsPage() {
  const t = await getT();

  const enrollments = await getMyEnrollments();
  const thisSemester = enrollments.filter((e) => e.grade === null);
  const graded = enrollments.filter((e) => e.grade !== null);

  // Group graded courses by semester, oldest first: [["Sem 1 · 2025/2026", [...]], ...]
  const sessions = [...new Set(graded.map((e) => e.session))].sort((a, b) =>
    sessionOrder(a).localeCompare(sessionOrder(b)),
  );
  const semesters = sessions.map((session) => {
    const courses = graded.filter((e) => e.session === session);
    return {
      session,
      courses,
      gpa: gpa(courses),
      credits: courses.reduce((sum, e) => sum + e.course.credits, 0),
    };
  });

  const cgpa = gpa(graded);
  const lastSession = sessions.at(-1);
  const cgpaBefore = gpa(graded.filter((e) => e.session !== lastSession));
  const change = Math.round((cgpa - cgpaBefore) * 100) / 100;
  const creditsEarned = semesters.reduce((sum, s) => sum + s.credits, 0);

  return (
    <div data-wide className="space-y-5">
      <PageHeader
        title={t("Results")}
        backHref="/courses"
        right={
          <a
            href="#"
            className="text-caption text-blue flex items-center gap-1 font-bold"
          >
            <IconDownload className="size-4" /> {t("Transcript")}
          </a>
        }
      />

      {/* Desktop: the CGPA card stays on the left while the courses scroll on the right */}
      <div className="space-y-5 md:grid md:grid-cols-[20rem_minmax(0,1fr)] md:items-start md:space-y-0 md:gap-x-8">
        {/* CGPA card */}
        <section className="rounded-card bg-blue p-4 text-white md:sticky md:top-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-caption text-white/80">{t("CGPA")}</p>
              <p className="text-page-title font-extrabold">
                {cgpa.toFixed(2)}
              </p>
              {semesters.length > 1 && (
                <p className="text-caption text-white/80">
                  {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(2)}{" "}
                  {t("last semester")}
                </p>
              )}
            </div>

            {/* One bar per semester; taller = higher GPA */}
            <div className="flex h-20 items-end gap-2">
              {semesters.map((s, i) => (
                <div
                  key={s.session}
                  className="flex w-8 flex-col items-center gap-1"
                >
                  <span className="text-[11px] text-white/80">
                    {s.gpa.toFixed(2)}
                  </span>
                  <div
                    className="w-full rounded-t-[4px] bg-white/35"
                    style={{ height: `${Math.max(6, (s.gpa - 2.5) * 30)}px` }}
                  />
                  <span className="text-[11px] whitespace-nowrap text-white/80">
                    {termLabel(i)}
                  </span>
                </div>
              ))}
              <div className="flex w-12 flex-col items-center gap-1">
                <span className="text-[11px] whitespace-nowrap text-white/80">
                  {t("In progress")}
                </span>
                <div className="h-1.5 w-8 rounded-t-[4px] bg-white/35" />
                <span className="text-[11px] font-bold whitespace-nowrap">
                  {termLabel(semesters.length)}
                </span>
              </div>
            </div>
          </div>

          <div className="text-caption mt-4 mb-1.5 flex justify-between">
            <span className="text-white/80">{t("Credits earned")}</span>
            <span className="font-bold">
              {creditsEarned} {t("of")} {CREDITS_TO_GRADUATE} {t("to graduate")}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white"
              style={{
                width: `${(creditsEarned / CREDITS_TO_GRADUATE) * 100}%`,
              }}
            />
          </div>
        </section>

        <div className="space-y-5">
          {/* This semester */}
          <section>
            <h2 className="text-meta mb-1 font-extrabold">
              {t("This semester")}{" "}
              <span className="text-caption text-muted font-medium">
                {t("coursework so far")}
              </span>
            </h2>
            <div className="divide-rule divide-y">
              {thisSemester.map((e) => (
                <CourseworkRow key={e.id} enrollment={e} />
              ))}
            </div>
          </section>

          {/* Past semesters, newest first. <details> opens and closes without any JavaScript. */}
          <section>
            <h2 className="text-meta mb-2 font-extrabold">
              {t("Past semesters")}
            </h2>
            <div className="space-y-2">
              {[...semesters].reverse().map((s, i) => (
                <details
                  key={s.session}
                  open={i === 0}
                  className="group rounded-card border-rule overflow-hidden border"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                    <div className="flex-1">
                      <p className="text-meta font-bold">{s.session}</p>
                      <p className="text-caption text-muted">
                        {s.courses.length} {t("courses ·")} {s.credits}{" "}
                        {t("credits")}
                      </p>
                    </div>
                    <span className="text-meta font-extrabold">
                      {s.gpa.toFixed(2)}
                    </span>
                    <IconChevronDown className="text-muted size-5 transition group-open:rotate-180" />
                  </summary>
                  <div className="divide-rule border-rule bg-soft divide-y border-t">
                    {s.courses.map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center gap-3 px-4 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-caption truncate font-semibold">
                            {e.course.name}
                          </p>
                          <p className="text-caption text-muted">
                            {e.course.code} · {e.course.credits} {t("credits")}
                          </p>
                        </div>
                        <Tag colour="grey">{e.grade}</Tag>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

// One course this semester: badge, name, progress bar, % so far and the grade it's heading for.
async function CourseworkRow({ enrollment }: { enrollment: MyEnrollment }) {
  const t = await getT();

  const { course, section, marks } = enrollment;
  const cw = coursework(marks);
  const percent = courseworkPercent(marks);
  const exam = section.finalExamAt && t.date(formatDate(section.finalExamAt));

  return (
    <Link
      href={`/courses/${course.code}/marks`}
      className="flex items-center gap-3 py-3"
    >
      <CourseBadge code={course.code} shortName={course.shortName} />
      <div className="min-w-0 flex-1">
        <p className="text-meta truncate font-bold">{course.name}</p>
        <div className="my-1.5">
          <ProgressBar
            percent={percent ?? 0}
            colour={courseColour(course.code).bar}
          />
        </div>
        <p className="text-caption text-muted truncate">
          {cw.score} {t("of")} {cw.marked} {t("marked")}
          {exam && t(" · final {exam}", { exam })}
        </p>
      </div>
      <div className="flex w-12 flex-col items-end gap-1">
        <p className="text-meta font-extrabold">
          {percent ?? "–"}
          <span className="text-caption text-muted font-medium">%</span>
        </p>
        {percent !== null && <Tag colour="grey">{gradeFor(percent)}</Tag>}
      </div>
    </Link>
  );
}

// 0 → "Y1 S1", 1 → "Y1 S2", 2 → "Y2 S1" ...
function termLabel(index: number): string {
  return `Y${Math.floor(index / 2) + 1} S${(index % 2) + 1}`;
}
