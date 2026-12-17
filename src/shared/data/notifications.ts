import { cache } from "react";

import { db } from "~/server/db";
import { formatDateTime } from "~/shared/dates";
import { fileLabel, fileSize } from "~/shared/ui/FileIcon";
import { materialDownloadUrl } from "~/shared/files";
import { getCurrentStudent } from "./student";

import { getT } from "~/shared/i18n/server";
import { facilityLabel } from "~/shared/i18n/translate";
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
  attachment?: {
    name: string;
    meta: string;
    url: string;
    download?: boolean;
    type?: string; // file type for the icon, e.g. "pdf" or "video"; PDF when not set
  };
  calendarLabel?: string;
  calendarUrl?: string;
  exams?: ExamEntry[];
};

// The data has no exam end time, so every paper is assumed to be 3 hours.
export const EXAM_MINUTES = 180;

const MY = "Asia/Kuala_Lumpur";
const DAY = 24 * 60 * 60 * 1000;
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
  const t = await getT();

  const student = await getCurrentStudent();
  const mine = {
    course: {
      sections: { some: { enrollments: { some: { studentId: student.id } } } },
    },
  };
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * DAY);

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
        // Upcoming work, plus anything that went past due in the last week
        where: { ...mine, dueAt: { gte: weekAgo } },
        include: {
          course: true,
          // Your own hand-in, or your group's for group work
          submissions: {
            where: {
              OR: [
                { studentId: student.id, groupId: null },
                { group: { members: { some: { id: student.id } } } },
              ],
            },
            select: { id: true },
          },
        },
        orderBy: { dueAt: "asc" },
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
      title: t("Final exam timetable released"),
      summary: t(
        "Final exams run from {v0} to {v1}. Check your venue and seat number.",
        { v0: t.date(dayMonth(first)), v1: t.date(dayMonth(last)) },
      ),
      source: "Registrar",
      tag: { label: t("Registrar"), colour: "red" },
      createdAt: startOfToday,
      paragraphs: [
        t(
          "The final examination timetable is now available. Check the date, time and venue of each of your papers, and report any clash to your faculty office.",
        ),
      ],
      facts: [
        {
          label: t("Exam period"),
          value: `${t.date(dayMonth(first))} – ${t.date(dayMonthYear(last))}`,
        },
        { label: t("Your papers"), value: String(exams.length) },
      ],
      footnote: t(
        "Bring your student ID card to every paper. Students without an ID will not be allowed into the hall.",
      ),
      exams,
      attachment: {
        name: `${t("Final exam timetable")}${session ? `, ${session}` : ""}`,
        meta: t("PDF · {count} papers", { count: exams.length }),
        url: "/notifications/exam/timetable",
        download: true,
      },
      calendarLabel: t("Add my {count} exams to calendar", {
        count: exams.length,
      }),
      calendarUrl: "/notifications/exam/calendar",
    });
  }

  for (const m of materials) {
    items.push({
      id: `material-${m.id}`,
      group: "courses",
      icon: "material",
      title: t("{title} uploaded", { title: m.title }),
      summary: t("Added to Week {week} materials.", { week: m.week }),
      source: `${m.course.code} ${m.course.name}`,
      tag: { label: m.course.shortName, colour: "blue" },
      createdAt: m.createdAt,
      paragraphs: [
        t("{title} has been added to Week {week} materials.", {
          title: m.title,
          week: m.week,
        }),
      ],
      // A recording opens its player page, a web link opens, other files download.
      attachment: {
        name: m.title,
        meta: [
          m.kind === "link" ? t("Link") : fileLabel(m.kind),
          m.sizeBytes ? fileSize(m.sizeBytes) : null,
          t("Week {week}", { week: m.week }),
        ]
          .filter(Boolean)
          .join(" · "),
        url:
          m.kind === "video"
            ? `/materials/${m.id}`
            : m.kind === "link"
              ? m.url
              : materialDownloadUrl(m.id),
        download: m.kind !== "video" && m.kind !== "link",
        type: m.kind,
      },
    });
  }

  // Up to five upcoming activities, as before, plus any that went past due last week with nothing handed in
  const upcoming = activities.filter((a) => a.dueAt >= now).slice(0, 5);
  const missed = activities.filter(
    (a) => a.dueAt < now && a.submissions.length === 0,
  );

  for (const a of missed) {
    items.push({
      id: `expired-${a.id}`,
      group: "courses",
      icon: "activity",
      title: t("{title} has expired", { title: a.title }),
      summary: t("Was due {when}. Nothing was handed in.", {
        when: t.date(formatDateTime(a.dueAt)),
      }),
      source: `${a.course.code} ${a.course.name}`,
      tag: { label: t("Expired"), colour: "red" },
      createdAt: a.dueAt,
      paragraphs: [
        t(
          "{title} was due {when} and nothing was handed in. Ask your lecturer if a late submission is still allowed.",
          { title: a.title, when: t.date(formatDateTime(a.dueAt)) },
        ),
      ],
      facts: [
        { label: t("Due"), value: t.date(formatDateTime(a.dueAt)) },
        { label: t("Type"), value: a.isGroup ? t("Group") : t("Individual") },
      ],
    });
  }

  for (const a of upcoming) {
    items.push({
      id: `activity-${a.id}`,
      group: "courses",
      icon: "activity",
      title: t("{title} due {v1}", {
        title: a.title,
        v1: t.date(weekday(a.dueAt)),
      }),
      summary: t("{kind} · due {when}.", {
        kind: a.isGroup ? t("Group") : t("Individual"),
        when: t.date(formatDateTime(a.dueAt)),
      }),
      source: `${a.course.code} ${a.course.name}`,
      tag: { label: a.course.shortName, colour: "amber" },
      createdAt: startOfToday,
      paragraphs: [a.description],
      facts: [
        { label: t("Due"), value: t.date(formatDateTime(a.dueAt)) },
        { label: t("Type"), value: a.isGroup ? t("Group") : t("Individual") },
      ],
    });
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
      footnote: t("Posted by {author}", { author: p.author }),
    });
  }

  for (const b of bookings) {
    items.push({
      id: `booking-${b.id}`,
      group: "university",
      icon: "booking",
      title: t("Booking confirmed"),
      summary: `${facilityLabel(b.facility, t)}, ${t.date(formatDateTime(b.startsAt))}.`,
      source: t("Facilities"),
      tag: { label: t("Facilities"), colour: "green" },
      createdAt: startOfToday,
      paragraphs: [
        t("Your booking for {facility} is confirmed.", {
          facility: facilityLabel(b.facility, t),
        }),
      ],
      facts: [
        { label: t("Where"), value: facilityLabel(b.facility, t) },
        { label: t("Starts"), value: t.date(formatDateTime(b.startsAt)) },
        { label: t("Ends"), value: t.date(formatDateTime(b.endsAt)) },
      ],
    });
  }

  for (const v of stickers) {
    items.push({
      id: `sticker-${v.id}`,
      group: "university",
      icon: "sticker",
      title: t("Vehicle sticker ready"),
      summary: t("Collect the {plateNo} sticker at the Security office.", {
        plateNo: v.plateNo,
      }),
      source: "Security office",
      tag: { label: t("Security"), colour: "grey" },
      createdAt: v.createdAt,
      paragraphs: [
        t(
          "Your sticker for {plateNo} ({model}) is ready. Collect it at the Security office and bring your student ID.",
          { plateNo: v.plateNo, model: v.model },
        ),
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
