// Owner: Rui Long. Opening /courses/BIC21203 goes to the Overview tab.
import { redirect } from "next/navigation";

import type { CourseTabPageProps } from "~/shared/course-tabs";

export default async function CoursePage({ params }: CourseTabPageProps) {
  const { code } = await params;
  redirect(`/courses/${code}/overview`);
}
