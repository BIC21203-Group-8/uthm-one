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

const LOW_ATTENDANCE = 80; // below this the percentage turns red

export default async function CoursesPage() {
  const [list, enrollments, registration] = await Promise.all([
    getMyCourseList(),
    getMyEnrollments(),
    getRegistrationBanner(),
  ]);

  const courses = list
    .map((course) => ({
      ...course,
      next: nextClass(course.section.schedule),
    }))
    .sort((a, b) => a.next.minutesAway - b.next.minutesAway);

  const credits = courses.reduce((sum, c) => sum + c.credits, 0);
  const session = enrollments.find((e) => e.grade === null)?.session;
  const cgpa = gpa(enrollments.filter((e) => e.grade !== null));

  return (
    <div data-wide className="space-y-4">
      <PageHeader title="Courses" />

      {registration && (
        <Link
          href="/registration"
          className="bg-soft flex items-center gap-3 rounded-2xl px-4 py-3"
        >
          <IconClipboardList className="text-blue size-6 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-meta font-bold">Course registration is open</p>
            <p className="text-caption text-muted">
              {registration.session} · closes{" "}
              {formatDate(new Date(registration.closesAt), true)}
            </p>
          </div>
          <IconChevronRight className="text-muted size-5 shrink-0" />
        </Link>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="bg-soft text-caption rounded-full px-3 py-1.5 font-bold">
          {session}
        </p>
        <p className="text-caption text-muted">
          {courses.length} courses · {credits} credits
        </p>
      </div>

      {courses.length > 0 ? (
        // Desktop: each course is its own card, two to a row
        <div className="divide-rule rounded-card border-rule divide-y overflow-hidden border bg-white lg:grid lg:grid-cols-2 lg:gap-3 lg:divide-y-0 lg:overflow-visible lg:border-0">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.code}/overview`}
              className="lg:rounded-card lg:border-rule flex items-center gap-3 px-4 py-3 lg:border"
            >
              <CourseBadge code={course.code} shortName={course.shortName} />

              <div className="min-w-0 flex-1">
                <p className="text-meta truncate font-bold">{course.name}</p>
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
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {course.quizOpen && <Tag>Quiz open</Tag>}
                    {course.newPosts > 0 && (
                      <Tag>
                        {course.newPosts} new{" "}
                        {course.newPosts === 1 ? "post" : "posts"}
                      </Tag>
                    )}
                    {course.newFiles > 0 && (
                      <Tag>
                        {course.newFiles} new{" "}
                        {course.newFiles === 1 ? "file" : "files"}
                      </Tag>
                    )}
                  </div>
                )}
              </div>

              <div className="text-right">
                <p
                  className={`text-meta font-extrabold ${
                    course.attendancePercent !== null &&
                    course.attendancePercent < LOW_ATTENDANCE
                      ? "text-red"
                      : ""
                  }`}
                >
                  {course.attendancePercent ?? "–"}%
                </p>
                <p className="text-caption text-muted">attended</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="No courses this semester" boxed />
      )}

      {/* Keep this link to Edmund's Results page (bottom of screen 06) */}
      <Card>
        <ListRow
          title="Results"
          subtitle={`CGPA ${cgpa.toFixed(2)} · coursework so far`}
          icon={<IconAward className="text-blue size-6" />}
          href="/results"
        />
      </Card>
    </div>
  );
}
