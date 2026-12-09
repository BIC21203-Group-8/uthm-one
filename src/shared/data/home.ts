import { db } from "~/server/db";
import { semesterWeek } from "~/shared/dates";
import { getCurrentStudent } from "./student";
import { getUnreadNotificationCount } from "./notifications";

import { getLang, getT } from "~/shared/i18n/server";
const MY = "Asia/Kuala_Lumpur";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CLASS_MINUTES = 120; // assumed length of one class

// Current day (0 = Mon) and minutes since midnight in Malaysia time.
function myNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
    timeZone: MY,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    day: DAYS.indexOf(get("weekday").slice(0, 3)),
    minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
  };
}

// "Mon 2:00 PM, BK4" -> { day: 0, start: 840, venue: "BK4" }
function parseSchedule(s: string) {
  const m = /^([A-Za-z]{3})\w*\s+(\d{1,2}):(\d{2})\s*(AM|PM),?\s*(.*)$/i.exec(
    s,
  );
  if (!m) return null;
  let hour = Number(m[2]) % 12;
  if (m[4]!.toUpperCase() === "PM") hour += 12;
  return {
    day: DAYS.indexOf(m[1]!.slice(0, 3)),
    start: hour * 60 + Number(m[3]),
    venue: m[5] ?? "",
  };
}

function clock(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

// The photo header on Home: quick to load, so it shows before the rest of the page.
export async function getHomeHero() {
  const [student, unread] = await Promise.all([
    getCurrentStudent(),
    getUnreadNotificationCount(),
  ]);
  const now = new Date();
  const t = await getT();
  const lang = await getLang();
  const hour =
    Number(
      new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        hour12: false,
        timeZone: MY,
      }).format(now),
    ) % 24;
  const day = new Intl.DateTimeFormat(lang === "ms" ? "ms-MY" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: MY,
  }).format(now);
  const week = semesterWeek(now);

  return {
    firstName: student.name.split(" ")[0] ?? student.name,
    greeting:
      hour < 12
        ? t("Good morning")
        : hour < 18
          ? t("Good afternoon")
          : t("Good evening"),
    dateLabel: week
      ? `${day} · ${t("Week {week} of {of}", { week: week.week, of: week.of })}`
      : day, // "Monday 30 Nov · Week 8 of 14"
    unread,
  };
}

// Everything under the photo header on Home.
export async function getHome() {
  const t = await getT();
  const student = await getCurrentStudent();
  const now = new Date();
  const mine = {
    course: {
      sections: { some: { enrollments: { some: { studentId: student.id } } } },
    },
  };

  const [enrollments, quizzes, due] = await Promise.all([
    db.enrollment.findMany({
      where: { studentId: student.id, grade: null },
      include: { section: { include: { course: true } } },
    }),
    db.quiz.findMany({
      where: {
        ...mine,
        opensAt: { lte: now },
        closesAt: { gte: now },
        attempts: {
          none: { studentId: student.id, submittedAt: { not: null } },
        }, // already submitted: nothing to remind
      },
      include: {
        course: true,
        attempts: { where: { studentId: student.id }, select: { id: true } },
      },
      orderBy: { closesAt: "asc" },
    }),
    db.activity.findMany({
      where: { ...mine, dueAt: { gte: now } },
      include: { course: true },
      orderBy: { dueAt: "asc" },
      take: 3,
    }),
  ]);

  // Class now, or the next class this week
  const clockNow = myNow();
  const nowMin = clockNow.day * 1440 + clockNow.minutes;
  let best: {
    state: "now" | "next";
    diff: number;
    courseId: string;
    code: string;
    name: string;
    venue: string;
    startLabel: string;
    untilLabel: string;
  } | null = null;

  for (const e of enrollments) {
    const s = parseSchedule(e.section.schedule);
    if (!s || s.day < 0) continue;
    let diff = s.day * 1440 + s.start - nowMin;
    const running = diff <= 0 && diff > -CLASS_MINUTES;
    if (!running && diff < 0) diff += 7 * 1440;
    const rank = running ? -1 : diff;
    if (!best || rank < best.diff) {
      best = {
        state: running ? "now" : "next",
        diff: rank,
        courseId: e.section.courseId,
        code: e.section.course.code,
        name: e.section.course.name,
        venue: s.venue,
        startLabel: `${t.date(DAYS[s.day]!)} ${t.date(clock(s.start))}`,
        untilLabel: t.date(clock(s.start + CLASS_MINUTES)),
      };
    }
  }

  const materials = best
    ? await db.material.findMany({
        where: { courseId: best.courseId },
        orderBy: { createdAt: "desc" },
        take: 2,
      })
    : [];

  return {
    // Every open quiz still to do, soonest to close first
    quizzes: quizzes.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      courseCode: quiz.course.code,
      started: quiz.attempts.length > 0, // in progress: the button says Continue
      minutesLeft: Math.max(
        0,
        Math.round((quiz.closesAt.getTime() - now.getTime()) / 60000),
      ),
    })),
    klass: best,
    materials,
    due,
  };
}
