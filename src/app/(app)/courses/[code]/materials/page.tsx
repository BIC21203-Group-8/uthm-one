// Owner: Rui Long · Design: screen 10 "Course · materials"
import type { CourseTabPageProps } from "~/shared/course-tabs";
import { Placeholder } from "~/shared/ui";

export default async function MaterialsTab({ params }: CourseTabPageProps) {
  const { code } = await params;
  return <Placeholder owner={`Rui Long, course ${code}`} />;
}
