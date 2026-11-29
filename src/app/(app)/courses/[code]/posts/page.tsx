// Owner: Rui Long · Design: screen 08 "Course · posts"
import type { CourseTabPageProps } from "~/shared/course-tabs";
import { Placeholder } from "~/shared/ui";

export default async function PostsTab({ params }: CourseTabPageProps) {
  const { code } = await params;
  return <Placeholder owner={`Rui Long, course ${code}`} />;
}
