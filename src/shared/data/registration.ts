import { db } from "~/server/db";
import { getCurrentStudent } from "./student";

export const REGISTRATION_SESSION = "Sem 2 · 2026/2027";

export async function getRegistrationOptions() {
  const student = await getCurrentStudent();
  const [period, options, existing] = await Promise.all([
    db.registrationPeriod.findUniqueOrThrow({
      where: { session: REGISTRATION_SESSION },
    }),
    db.registrationOption.findMany({
      where: { session: REGISTRATION_SESSION },
      include: { section: { include: { course: true } } },
      orderBy: [{ category: "asc" }, { section: { course: { name: "asc" } } }],
    }),
    db.enrollment.findMany({
      where: { studentId: student.id, session: REGISTRATION_SESSION },
      include: { section: { include: { course: true } } },
    }),
  ]);

  const groups = new Map<
    string,
    {
      courseId: string;
      code: string;
      name: string;
      shortName: string;
      credits: number;
      category: string;
      sections: {
        id: string;
        number: number;
        schedule: string;
        capacity: number;
        seatsTaken: number;
      }[];
    }
  >();
  for (const option of options) {
    const course = option.section.course;
    const row = groups.get(course.id) ?? {
      courseId: course.id,
      code: course.code,
      name: course.name,
      shortName: course.shortName,
      credits: course.credits,
      category: option.category,
      sections: [],
    };
    row.sections.push({
      id: option.sectionId,
      number: option.section.number,
      schedule: option.section.schedule,
      capacity: option.capacity,
      seatsTaken: option.seatsTaken,
    });
    groups.set(course.id, row);
  }

  return {
    courses: Array.from(groups.values()),
    selectedCourseIds: existing.map(
      (enrollment) => enrollment.section.courseId,
    ),
    registered: existing.map((enrollment) => ({
      courseId: enrollment.section.courseId,
      code: enrollment.section.course.code,
      name: enrollment.section.course.name,
      credits: enrollment.section.course.credits,
      sectionId: enrollment.sectionId,
      sectionNumber: enrollment.section.number,
      schedule: enrollment.section.schedule,
    })),
    session: period.session,
    closesAt: period.closesAt.toISOString(),
    maxCredits: period.maxCredits,
  };
}

export type TimetableCourse = {
  courseId: string;
  code: string;
  name: string;
  credits: number;
  sectionId: string;
  sectionNumber: number;
  schedule: string;
};

function scheduleParts(schedule: string) {
  const match = schedule.match(
    /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{1,2}):(\d{2})\s+(AM|PM),\s*(.+)$/i,
  );
  if (!match) return null;
  let hour = Number(match[2]);
  if (match[4]!.toUpperCase() === "PM" && hour !== 12) hour += 12;
  if (match[4]!.toUpperCase() === "AM" && hour === 12) hour = 0;
  return {
    day: match[1]!,
    start: hour * 60 + Number(match[3]),
    venue: match[5]!,
  };
}

function hasClash(items: TimetableCourse[]) {
  for (let i = 0; i < items.length; i++) {
    const a = scheduleParts(items[i]!.schedule);
    if (!a) continue;
    for (let j = i + 1; j < items.length; j++) {
      const b = scheduleParts(items[j]!.schedule);
      if (
        b &&
        a.day === b.day &&
        a.start < b.start + 120 &&
        b.start < a.start + 120
      )
        return true;
    }
  }
  return false;
}

export async function getTimetableChoices(courseIds: string[]) {
  const data = await getRegistrationOptions();
  const selected = data.courses.filter((course) =>
    courseIds.includes(course.courseId),
  );
  if (selected.length !== courseIds.length) return [];
  const registeredSections = new Set(
    data.registered.map((item) => item.sectionId),
  );
  let combinations: TimetableCourse[][] = [[]];
  for (const course of selected) {
    const sections = course.sections.filter(
      (section) =>
        section.capacity > section.seatsTaken ||
        registeredSections.has(section.id),
    );
    if (!sections.length) return [];
    const next: TimetableCourse[][] = [];
    for (const current of combinations) {
      for (const section of sections) {
        const candidate = [
          ...current,
          {
            courseId: course.courseId,
            code: course.code,
            name: course.name,
            credits: course.credits,
            sectionId: section.id,
            sectionNumber: section.number,
            schedule: section.schedule,
          },
        ];
        if (!hasClash(candidate)) next.push(candidate);
      }
    }
    combinations = next.slice(0, 800);
  }
  const score = (items: TimetableCourse[]) => {
    const meets = items
      .map((item) => scheduleParts(item.schedule))
      .filter((item) => item !== null);
    const byDay = new Map<string, number[]>();
    meets.forEach((meet) =>
      byDay.set(meet.day, [...(byDay.get(meet.day) ?? []), meet.start]),
    );
    const days = new Set(meets.map((meet) => meet.day));
    const early = meets.filter((meet) => meet.start < 9 * 60).length;
    const gaps = Array.from(byDay.values()).reduce((total, values) => {
      const times = values.sort((a, b) => a - b);
      return (
        total +
        times
          .slice(1)
          .reduce(
            (sum, time, index) => sum + Math.max(0, time - times[index]! - 120),
            0,
          )
      );
    }, 0);
    return { friday: days.has("Fri") ? 1 : 0, early, gaps };
  };
  combinations.sort((a, b) => {
    const x = score(a),
      y = score(b);
    return x.friday - y.friday || x.early - y.early || x.gaps - y.gaps;
  });
  return combinations.slice(0, 4);
}

export async function registerForSession(sectionIds: string[]) {
  const student = await getCurrentStudent();
  const ids = Array.from(new Set(sectionIds));
  if (!ids.length || ids.length !== sectionIds.length)
    return { ok: false as const, reason: "invalid" };

  return db.$transaction(async (tx) => {
    const period = await tx.registrationPeriod.findUniqueOrThrow({
      where: { session: REGISTRATION_SESSION },
    });
    const options = await tx.registrationOption.findMany({
      where: { sectionId: { in: ids }, session: REGISTRATION_SESSION },
      include: { section: { include: { course: true } } },
    });
    if (options.length !== ids.length)
      return { ok: false as const, reason: "invalid" };
    const fullOption = options.find(
      (option) => option.seatsTaken >= option.capacity,
    );
    if (fullOption) {
      const otherSections = await tx.registrationOption.findMany({
        where: {
          session: REGISTRATION_SESSION,
          section: { courseId: fullOption.section.courseId },
        },
        include: { section: true },
        orderBy: { section: { number: "asc" } },
      });
      return {
        ok: false as const,
        reason: "seat-taken",
        conflict: {
          courseId: fullOption.section.courseId,
          courseName: fullOption.section.course.name,
          sectionId: fullOption.sectionId,
          sectionNumber: fullOption.section.number,
          alternatives: otherSections
            .filter(
              (option) =>
                option.sectionId !== fullOption.sectionId &&
                option.seatsTaken < option.capacity,
            )
            .map((option) => ({
              sectionId: option.sectionId,
              sectionNumber: option.section.number,
              seatsLeft: option.capacity - option.seatsTaken,
            })),
        },
      };
    }
    const courseIds = options.map((option) => option.section.courseId);
    if (new Set(courseIds).size !== courseIds.length)
      return { ok: false as const, reason: "invalid" };
    const requiredCore = await tx.registrationOption.findMany({
      where: { session: REGISTRATION_SESSION, category: "core" },
      select: { section: { select: { courseId: true } } },
    });
    const requiredCoreIds = new Set(
      requiredCore.map((option) => option.section.courseId),
    );
    if (
      Array.from(requiredCoreIds).some(
        (courseId) => !courseIds.includes(courseId),
      )
    ) {
      return { ok: false as const, reason: "invalid" };
    }
    const coCurricularCount = options.filter(
      (option) => option.category === "co-curricular",
    ).length;
    if (coCurricularCount !== 1)
      return { ok: false as const, reason: "co-curricular" };
    if (
      options.reduce((sum, option) => sum + option.section.course.credits, 0) >
      period.maxCredits
    ) {
      return { ok: false as const, reason: "credit-limit" };
    }
    const existing = await tx.enrollment.count({
      where: { studentId: student.id, session: REGISTRATION_SESSION },
    });
    if (existing) return { ok: false as const, reason: "already-registered" };

    for (const option of options) {
      await tx.registrationOption.update({
        where: { id: option.id },
        data: { seatsTaken: { increment: 1 } },
      });
      await tx.enrollment.create({
        data: {
          studentId: student.id,
          sectionId: option.sectionId,
          session: REGISTRATION_SESSION,
        },
      });
    }
    return { ok: true as const };
  });
}
