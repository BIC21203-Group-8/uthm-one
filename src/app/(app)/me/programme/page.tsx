// Owner: Edmund · Reached from "Programme and semester" on screen 02 "Me" (not drawn in the design)
// Read only: shows how to combine data from two helpers on one page.
import { getCurrentStudent, getMyEnrollments } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, ListRow } from "~/shared/ui";

const CREDITS_TO_GRADUATE = 128;

export default async function ProgrammePage() {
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
      <PageHeader title="Programme and semester" backHref="/me" />

      <Card title="Programme">
        <ListRow title="Programme" subtitle={student.programme} />
        <ListRow title="Faculty" subtitle={student.faculty} />
        <ListRow
          title="Credits earned"
          right={`${creditsEarned} of ${CREDITS_TO_GRADUATE}`}
          href="/results"
        />
      </Card>

      <Card title="This semester">
        <ListRow
          title="Session"
          right={current[0]?.session ?? "Not registered"}
        />
        <ListRow
          title="Year and semester"
          right={`Year ${student.year} · Semester ${student.semester}`}
        />
        <ListRow
          title="Courses"
          right={`${current.length} courses · ${creditsNow} credits`}
          href="/courses"
        />
      </Card>
    </div>
  );
}
