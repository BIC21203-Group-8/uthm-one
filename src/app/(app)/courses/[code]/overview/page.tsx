// Owner: Rui Long · Design: screen 07 "Course · overview"
import type { CourseTabPageProps } from "~/shared/course-tabs";
import { Placeholder } from "~/shared/ui";

export default async function OverviewTab({ params }: CourseTabPageProps) {
  const { code } = await params;
  return <Placeholder owner={`Rui Long, course ${code}`} />;
}
