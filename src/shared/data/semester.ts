import { db } from "~/server/db";
import { semesterWeek } from "~/shared/dates";

// This semester's teaching week: { week: 8, of: 14 }, or null outside the teaching weeks.
// "This semester" is the latest one that has started.
export async function getTeachingWeek(now = new Date()) {
  const semester = await db.semester.findFirst({
    where: { startsOn: { lte: now } },
    orderBy: { startsOn: "desc" },
  });
  return semester ? semesterWeek(semester, now) : null;
}
