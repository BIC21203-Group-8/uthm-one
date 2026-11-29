// Owner: Edmund · Design: screen 13 "Results"
import Link from "next/link";

import { getMyEnrollments } from "~/shared/data";
import { coursework, courseworkPercent, gpa, gradeFor, sessionOrder } from "~/shared/grades";
import { PageHeader } from "~/shared/layout/PageHeader";
import type { MyEnrollment } from "~/shared/types";
import { ChevronRightIcon, CourseBadge, DownloadIcon, ProgressBar, Tag, courseColour } from "~/shared/ui";

const CREDITS_TO_GRADUATE = 128;

export default async function ResultsPage() {
  const enrollments = await getMyEnrollments();
  const thisSemester = enrollments.filter((e) => e.grade === null);
  const graded = enrollments.filter((e) => e.grade !== null);

  // Group graded courses by semester, oldest first: [["Sem 1 · 2025/2026", [...]], ...]
  const sessions = [...new Set(graded.map((e) => e.session))].sort((a, b) =>
    sessionOrder(a).localeCompare(sessionOrder(b)),
  );
  const semesters = sessions.map((session) => {
    const courses = graded.filter((e) => e.session === session);
    return { session, courses, gpa: gpa(courses), credits: courses.reduce((sum, e) => sum + e.course.credits, 0) };
  });

  const cgpa = gpa(graded);
  const lastSession = sessions.at(-1);
  const cgpaBefore = gpa(graded.filter((e) => e.session !== lastSession));
  const change = Math.round((cgpa - cgpaBefore) * 100) / 100;
  const creditsEarned = semesters.reduce((sum, s) => sum + s.credits, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Results"
        backHref="/courses"
        right={
          <a href="#" className="flex items-center gap-1 text-caption font-bold text-blue">
            <DownloadIcon className="size-4" /> Transcript
          </a>
        }
      />

      {/* CGPA card */}
      <section className="rounded-card bg-blue p-4 text-white">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-caption text-white/80">CGPA</p>
            <p className="text-page-title font-extrabold">{cgpa.toFixed(2)}</p>
            {semesters.length > 1 && (
              <p className="text-caption text-white/80">
                {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(2)} last semester
              </p>
            )}
          </div>

          {/* One bar per semester; taller = higher GPA */}
          <div className="flex h-20 items-end gap-2">
            {semesters.map((s, i) => (
              <div key={s.session} className="flex w-8 flex-col items-center gap-1">
                <span className="text-[11px] text-white/80">{s.gpa.toFixed(2)}</span>
                <div className="w-full rounded-t-[4px] bg-white/35" style={{ height: `${Math.max(6, (s.gpa - 2.5) * 30)}px` }} />
                <span className="text-[11px] whitespace-nowrap text-white/80">{termLabel(i)}</span>
              </div>
            ))}
            <div className="flex w-12 flex-col items-center gap-1">
              <span className="text-[11px] whitespace-nowrap text-white/80">In progress</span>
              <div className="h-1.5 w-8 rounded-t-[4px] bg-white/35" />
              <span className="text-[11px] font-bold whitespace-nowrap">{termLabel(semesters.length)}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 mb-1.5 flex justify-between text-caption">
          <span className="text-white/80">Credits earned</span>
          <span className="font-bold">
            {creditsEarned} of {CREDITS_TO_GRADUATE} to graduate
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
          <div className="h-full rounded-full bg-white" style={{ width: `${(creditsEarned / CREDITS_TO_GRADUATE) * 100}%` }} />
        </div>
      </section>

      {/* This semester */}
      <section>
        <h2 className="mb-1 text-meta font-extrabold">
          This semester <span className="text-caption font-medium text-muted">coursework so far</span>
        </h2>
        <div className="divide-y divide-rule">
          {thisSemester.map((e) => (
            <CourseworkRow key={e.id} enrollment={e} />
          ))}
        </div>
      </section>

      {/* Past semesters, newest first. <details> opens and closes without any JavaScript. */}
      <section>
        <h2 className="mb-2 text-meta font-extrabold">Past semesters</h2>
        <div className="space-y-2">
          {[...semesters].reverse().map((s, i) => (
            <details key={s.session} open={i === 0} className="group overflow-hidden rounded-card border border-rule">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                <div className="flex-1">
                  <p className="text-meta font-bold">{s.session}</p>
                  <p className="text-caption text-muted">
                    {s.courses.length} courses · {s.credits} credits
                  </p>
                </div>
                <span className="text-meta font-extrabold">{s.gpa.toFixed(2)}</span>
                <ChevronRightIcon className="size-5 text-muted transition group-open:rotate-90" />
              </summary>
              <div className="divide-y divide-rule border-t border-rule bg-soft">
                {s.courses.map((e) => (
                  <div key={e.id} className="flex items-center gap-3 px-4 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-caption font-semibold">{e.course.name}</p>
                      <p className="text-caption text-muted">
                        {e.course.code} · {e.course.credits} credits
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
  );
}

// One course this semester: badge, name, progress bar, % so far and the grade it's heading for.
function CourseworkRow({ enrollment }: { enrollment: MyEnrollment }) {
  const { course, section, marks } = enrollment;
  const cw = coursework(marks);
  const percent = courseworkPercent(marks);
  const exam = section.finalExamAt?.toLocaleDateString("en-MY", { day: "numeric", month: "short" });

  return (
    <Link href={`/courses/${course.code}/marks`} className="flex items-center gap-3 py-3">
      <CourseBadge code={course.code} shortName={course.shortName} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-meta font-bold">{course.name}</p>
        <div className="my-1.5">
          <ProgressBar percent={percent ?? 0} colour={courseColour(course.code).bar} />
        </div>
        <p className="truncate text-caption text-muted">
          {cw.score} of {cw.marked} marked{exam && ` · final ${exam}`}
        </p>
      </div>
      <div className="flex w-12 flex-col items-end gap-1">
        <p className="text-meta font-extrabold">
          {percent ?? "–"}
          <span className="text-caption font-medium text-muted">%</span>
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
