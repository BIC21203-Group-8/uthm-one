// Owner: Edmund · Reached from "Programme and semester" on screen 02 "Me" (not drawn in the design)
// Read only: shows how to combine data from two helpers on one page.
import { getCurrentStudent, getMyEnrollments } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, ListRow } from "~/shared/ui";

import { getT } from "~/shared/i18n/server";
const CREDITS_TO_GRADUATE = 128;

export default async function ProgrammePage() {
  const t = await getT();

  // Two independent reads: start both, then wait for both, instead of one after the other.
  const [student, enrollments] = await Promise.all([
    getCurrentStudent(),
    getMyEnrollments(),
  ]);

  const current = enrollments.filter((e) => e.grade === null);
  const creditsNow = current.reduce((sum, e) => sum + e.course.credits, 0);
  const creditsEarned = enrollments
    .filter((e) => e.grade !== null)
    .reduce((sum, e) => sum + e.course.credits, 0);

  return (
    <div className="space-y-5">
      <PageHeader title={t("Programme and semester")} backHref="/me" />

      <Card title={t("Programme")}>
        <ListRow title={t("Programme")} subtitle={student.programme} />
        <ListRow title={t("Faculty")} subtitle={student.faculty} />
        <ListRow
          title={t("Credits earned")}
          right={t("{earned} of {total}", {
            earned: creditsEarned,
            total: CREDITS_TO_GRADUATE,
          })}
          href="/results"
        />
      </Card>

      <Card title={t("This semester")}>
        {/* Only the student's own year and semester. The session ("Sem 2 · 2025/2026") counts the
            university's semesters, not the student's, and read like a contradiction next to it. */}
        <ListRow
          title={t("Semester")}
          right={t("Year {year} · Semester {semester}", {
            year: student.year,
            semester: student.semester,
          })}
        />
        <ListRow
          title={t("Courses")}
          right={t("{courses} courses · {credits} credits", {
            courses: current.length,
            credits: creditsNow,
          })}
          href="/courses"
        />
      </Card>
    </div>
  );
}
