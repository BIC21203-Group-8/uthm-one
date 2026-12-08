// Owner: Rui Long · Design: screen 06 "Courses"
import {
  IconAward,
  IconChevronRight,
  IconClipboardList,
} from "@tabler/icons-react";
import Link from "next/link";

import {
  getMyCourseList,
  getMyEnrollments,
  getRegistrationBanner,
} from "~/shared/data";
import { formatDate } from "~/shared/dates";
import { gpa } from "~/shared/grades";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, CourseBadge, EmptyState, ListRow, Tag } from "~/shared/ui";
import { nextClass } from "./_components/classTime";

import { getT } from "~/shared/i18n/server";
const LOW_ATTENDANCE = 80; // below this the percentage turns red

export default async function CoursesPage() {
  const t = await getT();

  const [list, enrollments, registration] = await Promise.all([
    getMyCourseList(),
    getMyEnrollments(),
    getRegistrationBanner(),
  ]);

  const courses = list
    .map((course) => ({
      ...course,
      next: nextClass(course.section.schedule, t),
    }))
    .sort((a, b) => a.next.minutesAway - b.next.minutesAway);

  const credits = courses.reduce((sum, c) => sum + c.credits, 0);
  const session = enrollments.find((e) => e.grade === null)?.session;
  const cgpa = gpa(enrollments.filter((e) => e.grade !== null));

  return (
    <div data-wide className="space-y-4">
      <PageHeader title={t("Courses")} />

      {registration && (
        <Link
          href="/registration"
          className="bg-soft flex items-center gap-3 rounded-2xl px-4 py-3"
        >
          <IconClipboardList className="text-blue size-6 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-meta font-bold">
              {t("Course registration is open")}
            </p>
            <p className="text-caption text-muted">
              {registration.session} {t("· closes")}{" "}
              {t.date(formatDate(new Date(registration.closesAt), true))}
            </p>
          </div>
          <IconChevronRight className="text-muted size-5 shrink-0" />
        </Link>
      )}

      {/* Desktop and tablet: three summary tiles instead of the small row below */}
      <div className="hidden gap-3 md:grid md:grid-cols-3">
        <div className="bg-soft rounded-card p-4">
          <p className="text-caption text-muted">{t("Semester")}</p>
          <p className="text-card-title font-extrabold">{session}</p>
        </div>
        <div className="bg-soft rounded-card p-4">
          <p className="text-caption text-muted">{t("Registered")}</p>
          <p className="text-card-title font-extrabold">
            {courses.length} {t("courses ·")} {credits} {t("credits")}
          </p>
        </div>
        <Link
          href="/results"
          className="bg-blue rounded-card hover:bg-blue/90 flex items-center justify-between gap-3 p-4 text-white"
        >
          <span>
            <span className="text-caption block text-white/80">
              {t("CGPA · see results")}
            </span>
            <span className="text-card-title block font-extrabold">
              {cgpa.toFixed(2)}
            </span>
          </span>
          <IconAward className="size-8 text-white/80" />
        </Link>
      </div>

      <div className="flex items-center justify-between gap-3 md:hidden">
        <p className="bg-soft text-caption rounded-full px-3 py-1.5 font-bold">
          {session}
        </p>
        <p className="text-caption text-muted">
          {courses.length} {t("courses ·")} {credits} {t("credits")}
        </p>
      </div>

      {courses.length > 0 ? (
        // Tablet and desktop: each course is its own card, with the attendance in the top corner
        <div className="divide-rule rounded-card border-rule divide-y overflow-hidden border bg-white md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 md:overflow-visible md:border-0 xl:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.code}/overview`}
              className="md:rounded-card md:border-rule md:hover:border-blue-rule md:hover:bg-blue-tint relative flex items-center gap-3 px-4 py-3 md:h-full md:flex-col md:items-stretch md:gap-4 md:border md:p-5"
            >
              <CourseBadge code={course.code} shortName={course.shortName} />

              <div className="min-w-0 flex-1 md:flex md:w-full md:flex-col">
                <p className="text-meta md:text-body truncate font-bold md:line-clamp-2 md:whitespace-normal">
                  {course.name}
                </p>
                <p className="text-caption text-muted truncate">
                  {course.code} · {course.section.lecturerName}
                </p>
                <p
                  className={`text-caption font-semibold ${
                    course.next.live ? "text-red" : "text-ink"
                  }`}
                >
                  {course.next.label}
                </p>

                {(course.quizOpen ||
                  course.newPosts > 0 ||
                  course.newFiles > 0) && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5 md:mt-4">
                    {course.quizOpen && <Tag>{t("Quiz open")}</Tag>}
                    {course.newPosts > 0 && (
                      <Tag>
                        {course.newPosts} {t("new")}{" "}
                        {course.newPosts === 1 ? t("post") : t("posts")}
                      </Tag>
                    )}
                    {course.newFiles > 0 && (
                      <Tag>
                        {course.newFiles} {t("new")}{" "}
                        {course.newFiles === 1 ? t("file") : t("files")}
                      </Tag>
                    )}
                  </div>
                )}
              </div>

              <div className="text-right md:absolute md:top-5 md:right-5">
                <p
                  className={`text-meta md:text-heading font-extrabold ${
                    course.attendancePercent !== null &&
                    course.attendancePercent < LOW_ATTENDANCE
                      ? "text-red"
                      : ""
                  }`}
                >
                  {course.attendancePercent == null
                    ? "–"
                    : `${course.attendancePercent}%`}
                </p>
                <p className="text-caption text-muted">{t("attended")}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title={t("No courses this semester")} boxed />
      )}

      {/* Keep this link to Edmund's Results page (bottom of screen 06) */}
      <Card className="md:hidden">
        <ListRow
          title={t("Results")}
          subtitle={t("CGPA {v0} · coursework so far", { v0: cgpa.toFixed(2) })}
          icon={<IconAward className="text-blue size-6" />}
          href="/results"
        />
      </Card>
    </div>
  );
}
