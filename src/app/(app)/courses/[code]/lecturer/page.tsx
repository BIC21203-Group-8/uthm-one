// Owner: Rui Long · Design: screen 12 "Course · lecturer"
import type { CourseTabPageProps } from "~/shared/course-tabs";
import { Placeholder } from "~/shared/ui";

export default async function LecturerTab({ params }: CourseTabPageProps) {
  const { code } = await params;
  return <Placeholder owner={`Rui Long, course ${code}`} />;
}
