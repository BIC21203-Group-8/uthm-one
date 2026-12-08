import { cache } from "react";

import { db } from "~/server/db";
import { formatDateTime } from "~/shared/dates";
import { getCurrentStudent } from "./student";

export type ExamEntry = {
  code: string;
  name: string;
  startsAt: Date;
  venue: string;
};

export type NotificationItem = {
  id: string;
  group: "courses" | "university";
  icon: "exam" | "material" | "activity" | "booking" | "sticker" | "post";
  title: string;
  summary: string;
  source: string;
  tag: { label: string; colour: "blue" | "green" | "amber" | "red" | "grey" };
  createdAt: Date;
  paragraphs: string[];
  facts?: { label: string; value: string }[];
  footnote?: string;
  attachment?: { name: string; meta: string; url: string; download?: boolean };
  calendarLabel?: string;
  calendarUrl?: string;
  exams?: ExamEntry[];
};

// The data has no exam end time, so every paper is assumed to be 3 hours.
export const EXAM_MINUTES = 180;

const MY = "Asia/Kuala_Lumpur";
const dayMonth = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: MY,
  }).format(d);
const dayMonthYear = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: MY,
  }).format(d);
const weekday = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: MY }).format(d);

// This semester's enrollments that have a final exam. Own data only.
async function loadExams(studentId: string) {
  return db.enrollment.findMany({
    where: { studentId, grade: null, section: { finalExamAt: { not: null } } },
    include: { section: { include: { course: true } } },
  });
}

type ExamRow = Awaited<ReturnType<typeof loadExams>>[number];

function toExamEntries(rows: ExamRow[]): ExamEntry[] {
  return rows
    .flatMap((r) =>
      r.section.finalExamAt
        ? [
            {
              code: r.section.course.code,
              name: r.section.course.name,
              startsAt: r.section.finalExamAt,
              venue: r.section.finalExamVenue ?? "To be announced",
            },
          ]
        : [],
    )
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

// Used by the exam PDF and calendar downloads.
export async function getMyExams() {
  const student = await getCurrentStudent();
  const rows = await loadExams(student.id);
  return {
    student: {
      name: student.name,
      matricNo: student.matricNo,
      programme: student.programme,
    },
    session: rows[0]?.session ?? "",
    exams: toExamEntries(rows),
  };
}

// Number on the bell: course posts from the last 3 days, minus anything already marked read.
export const getUnreadNotificationCount = cache(async (): Promise<number> => {
  const student = await getCurrentStudent();
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const since =
    student.notificationsReadAt && student.notificationsReadAt > threeDaysAgo
      ? student.notificationsReadAt
      : threeDaysAgo;

  return db.post.count({
    where: {
      createdAt: { gte: since },
      course: {
        sections: {
          some: { enrollments: { some: { studentId: student.id } } },
        },
      },
    },
  });
});

// "Mark all read": remember this moment, so older posts stop counting as new.
export async function markAllNotificationsRead(): Promise<void> {
  const student = await getCurrentStudent();
  await db.student.update({
    where: { id: student.id },
    data: { notificationsReadAt: new Date() },
  });
}

// Builds the whole feed from existing tables. Own data only.
export async function getNotifications(): Promise<NotificationItem[]> {
  const student = await getCurrentStudent();
  const mine = {
    course: {
      sections: { some: { enrollments: { some: { studentId: student.id } } } },
    },
  };
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [posts, materials, activities, bookings, stickers, examRows] =
    await Promise.all([
      db.post.findMany({
        where: mine,
        include: { course: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      db.material.findMany({
        where: mine,
        include: { course: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      db.activity.findMany({
        where: {
          ...mine,
          OR: [{ dueAt: { gte: new Date() } }, { dueAt: { lt: new Date() } }],
        },
        include: {
          course: true,
          submissions: {
            where: { studentId: student.id, groupId: null },
            select: { id: true },
          },
        },
        orderBy: { dueAt: "asc" },
        take: 30,
      }),
      db.booking.findMany({
        where: { studentId: student.id, status: "approved" },
        take: 5,
      }),
      db.vehicleApplication.findMany({
        where: { studentId: student.id, status: "approved" },
        take: 5,
      }),
      loadExams(student.id),
    ]);

  const items: NotificationItem[] = [];

  // Registrar: final exam timetable
  const exams = toExamEntries(examRows);
  if (exams.length > 0) {
    const first = exams[0]!.startsAt;
    const last = exams[exams.length - 1]!.startsAt;
    const session = examRows[0]?.session ?? "";
    items.push({
      id: "exam",
      group: "university",
      icon: "exam",
      title: "Final exam timetable released",
      summary: `Final exams run from ${dayMonth(first)} to ${dayMonth(last)}. Check your venue and seat number.`,
      source: "Registrar",
      tag: { label: "Registrar", colour: "red" },
      createdAt: startOfToday,
      paragraphs: [
        "The final examination timetable is now available. Check the date, time and venue of each of your papers, and report any clash to your faculty office.",
      ],
      facts: [
        {
          label: "Exam period",
          value: `${dayMonth(first)} – ${dayMonthYear(last)}`,
        },
        { label: "Your papers", value: String(exams.length) },
      ],
      footnote:
        "Bring your student ID card to every paper. Students without an ID will not be allowed into the hall.",
      exams,
      attachment: {
        name: `Final exam timetable${session ? `, ${session}` : ""}`,
        meta: `PDF · ${exams.length} papers`,
        url: "/notifications/exam/timetable",
        download: true,
      },
      calendarLabel: `Add my ${exams.length} exams to calendar`,
      calendarUrl: "/notifications/exam/calendar",
    });
  }

  for (const m of materials) {
    items.push({
      id: `material-${m.id}`,
      group: "courses",
      icon: "material",
      title: `${m.title} uploaded`,
      summary: `Added to Week ${m.week} materials.`,
      source: `${m.course.code} ${m.course.name}`,
      tag: { label: m.course.shortName, colour: "blue" },
      createdAt: m.createdAt,
      paragraphs: [`${m.title} has been added to Week ${m.week} materials.`],
      attachment: {
        name: m.title,
        meta: `${m.kind.toUpperCase()} · Week ${m.week}`,
        url: m.url,
      },
    });
  }

  // Activities: due soon (within 2 days, not handed in) and expired (past due, not handed in)
  const now = new Date();
  const soon = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

  for (const a of activities) {
    const submitted = a.submissions.length > 0;
    const isGroup = a.isGroup;

    // Expired: past due and not handed in (group work is judged by group, not here)
    if (a.dueAt < now) {
      if (submitted || isGroup) continue;
      items.push({
        id: `expired-${a.id}`,
        group: "courses",
        icon: "activity",
        title: `${a.title} has expired`,
        summary: `The due date passed on ${formatDateTime(a.dueAt)}. No submission was made.`,
        source: `${a.course.code} ${a.course.name}`,
        tag: { label: "Expired", colour: "red" },
        createdAt: a.dueAt,
        paragraphs: [
          `${a.title} was due on ${formatDateTime(a.dueAt)}. You did not submit a file, so the mark is 0 unless your lecturer allows a late submission.`,
        ],
      });
      continue;
    }

    // Due soon: within 2 days and not yet handed in
    if (a.dueAt <= soon && !submitted) {
      items.push({
        id: `soon-${a.id}`,
        group: "courses",
        icon: "activity",
        title: `${a.title} due ${weekday(a.dueAt)}`,
        summary: `Due ${formatDateTime(a.dueAt)}. You haven't submitted yet.`,
        source: `${a.course.code} ${a.course.name}`,
        tag: { label: "Due soon", colour: "amber" },
        createdAt: now,
        paragraphs: [a.description],
        facts: [
          { label: "Due", value: formatDateTime(a.dueAt) },
          { label: "Type", value: isGroup ? "Group" : "Individual" },
        ],
      });
    }
  }

  for (const p of posts) {
    items.push({
      id: `post-${p.id}`,
      group: "courses",
      icon: "post",
      title: p.title,
      summary: p.body,
      source: `${p.course.code} ${p.course.name}`,
      tag: { label: p.course.shortName, colour: "blue" },
      createdAt: p.createdAt,
      paragraphs: [p.body],
      footnote: `Posted by ${p.author}`,
    });
  }

  for (const b of bookings) {
    items.push({
      id: `booking-${b.id}`,
      group: "university",
      icon: "booking",
      title: "Booking confirmed",
      summary: `${b.facility}, ${formatDateTime(b.startsAt)}.`,
      source: "Facilities",
      tag: { label: "Facilities", colour: "green" },
      createdAt: startOfToday,
      paragraphs: [`Your booking for ${b.facility} is confirmed.`],
      facts: [
        { label: "Where", value: b.facility },
        { label: "Starts", value: formatDateTime(b.startsAt) },
        { label: "Ends", value: formatDateTime(b.endsAt) },
      ],
    });
  }

  for (const v of stickers) {
    items.push({
      id: `sticker-${v.id}`,
      group: "university",
      icon: "sticker",
      title: "Vehicle sticker ready",
      summary: `Collect the ${v.plateNo} sticker at the Security office.`,
      source: "Security office",
      tag: { label: "Security", colour: "grey" },
      createdAt: v.createdAt,
      paragraphs: [
        `Your sticker for ${v.plateNo} (${v.model}) is ready. Collect it at the Security office and bring your student ID.`,
      ],
    });
  }

  return items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// One item for notifications/[id]. Same feed, so it only ever shows own data.
export async function getNotification(id: string) {
  const items = await getNotifications();
  return items.find((i) => i.id === id) ?? null;
}
