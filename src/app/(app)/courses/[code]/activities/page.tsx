// Owner: Kai Teng · Design: screen 21 "Course · activities"
import type { CourseTabPageProps } from "~/shared/course-tabs";
import { Placeholder } from "~/shared/ui";

export default async function ActivitiesTab({ params }: CourseTabPageProps) {
  const { code } = await params;
  return <Placeholder owner={`Kai Teng, course ${code}`} />;
}
