// Owner: Rui Long · Materials: a course's files by week (screen 10), one recording (screen 11).
import { db } from "~/server/db";
import { getCourse } from "./courses";
import { getCurrentStudent } from "./student";

const NEW_FOR_MS = 3 * 24 * 60 * 60 * 1000; // a file is "NEW" for 3 days

export type MaterialFile = {
  id: string;
  title: string;
  kind: string; // "pdf" | "slides" | "zip" | "link" | "video"
  url: string;
  sizeBytes: number | null;
  durationMin: number | null;
  captions: string | null;
  createdAt: Date;
  isNew: boolean;
};

// One week's files. Week 0 is files that don't belong to a week, like past papers.
export type MaterialGroup = {
  week: number;
  topic: string | null;
  latest: Date; // when the newest file in the week was added
  files: MaterialFile[];
};

// A course's files grouped by week, newest week first and week 0 last. `search` keeps only files
// whose title contains it. `total` is every file in the course, so the page can tell
// "no files yet" from "nothing matches". Null if the student isn't enrolled in the course.
export async function getCourseMaterials(code: string, search = "") {
  const course = await getCourse(code);
  if (!course) return null;

  const q = search.trim();
  const [rows, total] = await Promise.all([
    db.material.findMany({
      where: { courseId: course.id, ...(q ? { title: { contains: q } } : {}) },
      orderBy: { createdAt: "desc" },
    }),
    db.material.count({ where: { courseId: course.id } }),
  ]);

  const now = Date.now();
  const byWeek = new Map<number, MaterialGroup>();
  for (const m of rows) {
    const group = byWeek.get(m.week) ?? {
      week: m.week,
      topic: m.topic,
      latest: m.createdAt, // rows are newest first, so the first one is the latest
      files: [],
    };
    group.topic ??= m.topic;
    group.files.push({
      id: m.id,
      title: m.title,
      kind: m.kind,
      url: m.url,
      sizeBytes: m.sizeBytes,
      durationMin: m.durationMin,
      captions: m.captions,
      createdAt: m.createdAt,
      isNew: now - m.createdAt.getTime() < NEW_FOR_MS,
    });
    byWeek.set(m.week, group);
  }

  const order = (week: number) => (week === 0 ? -1 : week);
  const groups = [...byWeek.values()].sort(
    (a, b) => order(b.week) - order(a.week),
  );
  return { groups, total };
}

// One file for the recording page. Null if it doesn't exist or isn't in one of the student's courses.
export async function getMaterial(id: string) {
  const student = await getCurrentStudent();
  const material = await db.material.findFirst({
    where: {
      id,
      course: {
        sections: {
          some: { enrollments: { some: { studentId: student.id } } },
        },
      },
    },
    include: {
      course: {
        select: {
          code: true,
          sections: {
            where: { enrollments: { some: { studentId: student.id } } },
            select: { lecturerName: true },
            take: 1,
          },
        },
      },
    },
  });
  if (!material) return null;

  return {
    ...material,
    courseCode: material.course.code,
    lecturer: material.course.sections[0]?.lecturerName ?? null,
  };
}
