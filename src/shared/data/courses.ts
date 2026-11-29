import { db } from "~/server/db";
import type { MyCourse } from "~/shared/types";
import { getCurrentStudent } from "./student";

// The student's courses this semester.
export async function getMyCourses(): Promise<MyCourse[]> {
  const student = await getCurrentStudent();
  const enrollments = await db.enrollment.findMany({
    where: { studentId: student.id, grade: null }, // no grade yet = this semester
    include: { section: { include: { course: true } } },
  });

  return enrollments.map((e) => ({ ...e.section.course, section: e.section }));
}

// One of the student's courses this semester, e.g. getCourse("BIC21203"). Null if not enrolled.
export async function getCourse(code: string): Promise<MyCourse | null> {
  const courses = await getMyCourses();
  return courses.find((course) => course.code === code) ?? null;
}
