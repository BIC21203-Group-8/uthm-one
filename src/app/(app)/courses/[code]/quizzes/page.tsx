// Owner: Huey Lym · Design: screen 25 "Course · quizzes"
import type { CourseTabPageProps } from "~/shared/course-tabs";
import { Placeholder } from "~/shared/ui";

export default async function QuizzesTab({ params }: CourseTabPageProps) {
  const { code } = await params;
  return <Placeholder owner={`Huey Lym, course ${code}`} />;
}
