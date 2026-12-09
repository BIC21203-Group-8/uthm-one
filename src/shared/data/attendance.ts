import { db } from "~/server/db";
import { getCurrentStudent } from "./student";

// Courses are returned from the signed-in student's current enrollments only.
export async function getMyScanCourses() {
  const student = await getCurrentStudent();
  const now = new Date();
  const malaysiaNow = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const todayStart = new Date(
    Date.UTC(
      malaysiaNow.getUTCFullYear(),
      malaysiaNow.getUTCMonth(),
      malaysiaNow.getUTCDate(),
    ) -
      8 * 60 * 60 * 1000,
  );
  const tomorrow = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
  const enrollments = await db.enrollment.findMany({
    where: { studentId: student.id, grade: null },
    include: {
      section: {
        include: {
          course: true,
          attendance: {
            where: {
              studentId: student.id,
              date: { gte: todayStart, lt: tomorrow },
            },
            take: 1,
          },
        },
      },
    },
  });

  return enrollments.map(({ section }) => ({
    courseId: section.course.id,
    code: section.course.code,
    name: section.course.name,
    sectionId: section.id,
    sectionNumber: section.number,
    schedule: section.schedule,
    latestAttendance: section.attendance[0]?.status ?? null,
  }));
}

export type AttendanceScanResult =
  | {
      status: "recorded";
      courseName: string;
      code: string;
      sectionNumber: number;
    }
  | { status: "wrong-class"; code: string | null; courseName: string | null }
  | {
      status: "already-recorded";
      courseName: string;
      code: string;
      sectionNumber: number;
    }
  | { status: "invalid" };

// QR codes may contain a course code directly or JSON with sectionId/courseCode.
// The enrollment check is authoritative; a QR code cannot record for another student.
export async function recordScannedAttendance(
  rawValue: string,
): Promise<AttendanceScanResult> {
  const student = await getCurrentStudent();
  let courseCode: string | null = null;
  let sectionId: string | null = null;
  const value = rawValue.trim();

  try {
    const parsed: unknown = JSON.parse(value);
    if (parsed && typeof parsed === "object") {
      const payload = parsed as Record<string, unknown>;
      if (typeof payload.courseCode === "string")
        courseCode = payload.courseCode;
      if (typeof payload.sectionId === "string") sectionId = payload.sectionId;
    } else {
      // A typed code like 21203 is valid JSON too (a number), so use it as it was typed
      courseCode = value;
    }
  } catch {
    courseCode = value;
  }

  if (!courseCode && !sectionId) return { status: "invalid" };

  // Match a scanned/typed value against the course code or an optional numeric scanCode.
  const normalizedCode = courseCode?.toUpperCase() ?? null;
  const courseMatch = normalizedCode
    ? { OR: [{ code: normalizedCode }, { scanCode: normalizedCode }] }
    : undefined;

  const enrollment = await db.enrollment.findFirst({
    where: {
      studentId: student.id,
      grade: null,
      section: {
        ...(sectionId ? { id: sectionId } : {}),
        ...(courseMatch ? { course: courseMatch } : {}),
      },
    },
    include: { section: { include: { course: true } } },
  });

  if (!enrollment) {
    const otherSection = await db.section.findFirst({
      where: {
        ...(sectionId ? { id: sectionId } : {}),
        ...(courseMatch ? { course: courseMatch } : {}),
      },
      include: { course: true },
    });
    return {
      status: "wrong-class",
      code: otherSection?.course.code ?? courseCode,
      courseName: otherSection?.course.name ?? null,
    };
  }

  const now = new Date();
  const malaysiaNow = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const start = new Date(
    Date.UTC(
      malaysiaNow.getUTCFullYear(),
      malaysiaNow.getUTCMonth(),
      malaysiaNow.getUTCDate(),
    ) -
      8 * 60 * 60 * 1000,
  );
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  const existing = await db.attendance.findFirst({
    where: {
      studentId: student.id,
      sectionId: enrollment.sectionId,
      date: { gte: start, lt: end },
    },
  });
  if (existing) {
    return {
      status: "already-recorded",
      courseName: enrollment.section.course.name,
      code: enrollment.section.course.code,
      sectionNumber: enrollment.section.number,
    };
  }

  await db.attendance.create({
    data: {
      studentId: student.id,
      sectionId: enrollment.sectionId,
      date: now,
      status: "present",
    },
  });

  return {
    status: "recorded",
    courseName: enrollment.section.course.name,
    code: enrollment.section.course.code,
    sectionNumber: enrollment.section.number,
  };
}
