import { db } from "~/server/db";
import { getCourse } from "./courses";
import { getCurrentStudent } from "./student";

// Everything the course overview tab needs. Null if not enrolled.
export async function getCourseOverview(code: string) {
  const [student, course] = await Promise.all([
    getCurrentStudent(),
    getCourse(code),
  ]);
  if (!course) return null;

  const now = new Date();

  // All four lookups at once: a quiz open right now, attendance, the latest post,
  // and the next two activities that are not past their due date.
  const [quiz, attendance, post, activities] = await Promise.all([
    db.quiz.findFirst({
      where: {
        courseId: course.id,
        opensAt: { lte: now },
        closesAt: { gt: now },
        attempts: {
          none: { studentId: student.id, submittedAt: { not: null } },
        }, // already submitted
      },
      orderBy: { closesAt: "asc" },
      include: {
        attempts: { where: { studentId: student.id }, select: { id: true } },
        _count: { select: { questions: true } },
      },
    }),
    db.attendance.findMany({
      where: { studentId: student.id, sectionId: course.section.id },
    }),
    db.post.findFirst({
      where: { courseId: course.id },
      orderBy: { createdAt: "desc" },
    }),
    db.activity.findMany({
      where: { courseId: course.id, dueAt: { gte: now } },
      orderBy: { dueAt: "asc" },
      take: 2,
      include: { groups: { where: { members: { some: { id: student.id } } } } },
    }),
  ]);

  const attended = attendance.filter((a) => a.status !== "absent").length;
  const attendancePercent =
    attendance.length > 0
      ? Math.floor((attended / attendance.length) * 100)
      : null;

  return { course, quiz, attendancePercent, post, activities };
}
