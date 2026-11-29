// Owner: Rui Long · Design: screen 06 "Courses"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, ListRow, Placeholder } from "~/shared/ui";

export default function CoursesPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Courses" />
      <Placeholder owner="Rui Long" />
      {/* Keep this link to Edmund's Results page (bottom of screen 06) */}
      <Card>
        <ListRow
          title="Results"
          subtitle="CGPA and coursework so far"
          href="/results"
        />
      </Card>
    </div>
  );
}
