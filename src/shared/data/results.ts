import { db } from "~/server/db";
import type { MyEnrollment } from "~/shared/types";
import { getCurrentStudent } from "./student";

// Every course the student has taken (graded) or is taking (grade = null), with marks.
export async function getMyEnrollments(): Promise<MyEnrollment[]> {
  const student = await getCurrentStudent();
  const enrollments = await db.enrollment.findMany({
    where: { studentId: student.id },
    include: { section: { include: { course: true } }, marks: true },
  });

  return enrollments.map((e) => ({ ...e, course: e.section.course }));
}

// One course this semester with its marks, e.g. getMyEnrollment("BIC21203").
export async function getMyEnrollment(
  code: string,
): Promise<MyEnrollment | null> {
  const enrollments = await getMyEnrollments();
  return (
    enrollments.find((e) => e.course.code === code && e.grade === null) ?? null
  );
}
