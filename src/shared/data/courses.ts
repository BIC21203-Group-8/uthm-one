import { cache } from "react";

import { db } from "~/server/db";
import type { MyCourse } from "~/shared/types";
import { REGISTRATION_SESSION } from "./registration";
import { getCurrentStudent } from "./student";

// The student's courses this semester. Cached per page load: the course layout and its tab both ask.
export const getMyCourses = cache(async (): Promise<MyCourse[]> => {
  const student = await getCurrentStudent();
  const enrollments = await db.enrollment.findMany({
    where: {
      studentId: student.id,
      grade: null, // no grade yet = this semester
      session: { not: REGISTRATION_SESSION }, // courses just registered for next semester come later
    },
    include: { section: { include: { course: true } } },
  });

  // A course can show up twice (e.g. a second section registered for it): list each course once.
  const seen = new Set<string>();
  return enrollments
    .filter(
      (e) => !seen.has(e.section.courseId) && seen.add(e.section.courseId),
    )
    .map((e) => ({ ...e.section.course, section: e.section }));
});

// One of the student's courses this semester, e.g. getCourse("BIC21203"). Null if not enrolled.
export async function getCourse(code: string): Promise<MyCourse | null> {
  const courses = await getMyCourses();
  return courses.find((course) => course.code === code) ?? null;
}

// Courses list (screen 06): each course with its attendance and what's new.
export async function getMyCourseList() {
  const [student, courses] = await Promise.all([
    getCurrentStudent(),
    getMyCourses(),
  ]);

  const now = new Date();
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
  const recent = { gte: threeDaysAgo, lte: now };

  return Promise.all(
    courses.map(async (course) => {
      const [attendance, openQuizzes, newPosts, newFiles] = await Promise.all([
        db.attendance.findMany({
          where: { studentId: student.id, sectionId: course.section.id },
        }),
        db.quiz.count({
          where: {
            courseId: course.id,
            opensAt: { lte: now },
            closesAt: { gt: now },
            attempts: {
              none: { studentId: student.id, submittedAt: { not: null } },
            }, // already submitted
          },
        }),
        db.post.count({ where: { courseId: course.id, createdAt: recent } }),
        db.material.count({
          where: { courseId: course.id, createdAt: recent },
        }),
      ]);

      const attended = attendance.filter((a) => a.status !== "absent").length;
      const attendancePercent =
        attendance.length > 0
          ? Math.floor((attended / attendance.length) * 100)
          : null;

      return {
        ...course,
        attendancePercent,
        quizOpen: openQuizzes > 0,
        newPosts,
        newFiles,
      };
    }),
  );
}

// The Lecturer tab (screen 12): the student's section's lecturer, with consultation hours by day.
// Null if the student isn't taking the course.
export async function getCourseLecturer(code: string) {
  const course = await getCourse(code);
  if (!course) return null;

  const hours = await db.consultationHour.findMany({
    where: { sectionId: course.section.id },
    orderBy: [{ day: "asc" }, { startMin: "asc" }],
  });
  const s = course.section;
  return {
    name: s.lecturerName,
    position: s.lecturerPosition,
    email: s.lecturerEmail,
    office: s.lecturerRoom,
    phone: s.lecturerPhone,
    hours,
  };
}
