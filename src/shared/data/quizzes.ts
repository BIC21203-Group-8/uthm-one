import { db } from "~/server/db";
import { getCourse } from "./courses";
import { getCurrentStudent } from "./student";

// Every quiz allows one attempt (screens 25 and 26). There is no per-quiz setting yet.
export const QUIZ_ATTEMPTS = 1;

export type QuizRow = {
  id: string;
  title: string;
  opensAt: Date;
  closesAt: Date;
  durationMin: number;
  totalMarks: number;
  weight: number | null; // % of the final mark, from Mark.outOf
  score: number | null; // raw score out of totalMarks
  classAverage: number | null; // raw, out of totalMarks
};

// "Quiz 2: JavaScript" and "Quiz 2 · JavaScript" count as the same title.
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const round1 = (n: number) => Math.round(n * 10) / 10;

// Quizzes of one of the student's own courses, split for screen 25. Null if not enrolled.
export async function getCourseQuizzes(code: string) {
  const course = await getCourse(code);
  if (!course) return null;
  const student = await getCurrentStudent();
  const now = new Date();

  const [quizzes, marks] = await Promise.all([
    db.quiz.findMany({
      where: { courseId: course.id },
      orderBy: { opensAt: "asc" },
    }),
    db.mark.findMany({
      where: {
        category: "Quizzes",
        enrollment: { studentId: student.id, sectionId: course.section.id },
      },
    }),
  ]);

  const rows: QuizRow[] = quizzes.map((q) => {
    const mark = marks.find((m) => key(m.title) === key(q.title));
    // Mark scores are in final-mark points; the quiz page shows raw marks.
    const toRaw = (v: number | null | undefined) =>
      mark && v != null && mark.outOf > 0
        ? round1((v / mark.outOf) * q.totalMarks)
        : null;
    return {
      id: q.id,
      title: q.title,
      opensAt: q.opensAt,
      closesAt: q.closesAt,
      durationMin: q.durationMin,
      totalMarks: q.totalMarks,
      weight: mark ? mark.outOf : null,
      score: toRaw(mark?.score),
      classAverage: toRaw(mark?.classAverage),
    };
  });

  return {
    open: rows.filter((r) => r.opensAt <= now && r.closesAt > now),
    upcoming: rows.filter((r) => r.opensAt > now),
    completed: rows
      .filter((r) => r.closesAt <= now)
      .sort((a, b) => b.closesAt.getTime() - a.closesAt.getTime()),
  };
}
// One quiz for quizzes/[id] (screen 26). Null if it isn't in one of the student's own courses.
export async function getQuiz(id: string) {
  const quiz = await db.quiz.findUnique({
    where: { id },
    include: { course: true },
  });
  if (!quiz) return null;
  const course = await getCourse(quiz.course.code);
  if (!course) return null;
  const student = await getCurrentStudent();

  const marks = await db.mark.findMany({
    where: {
      category: "Quizzes",
      enrollment: { studentId: student.id, sectionId: course.section.id },
    },
  });
  const mark = marks.find((m) => key(m.title) === key(quiz.title));

  const now = new Date();
  const state: "open" | "upcoming" | "closed" =
    quiz.closesAt <= now ? "closed" : quiz.opensAt > now ? "upcoming" : "open";

  return {
    id: quiz.id,
    title: quiz.title,
    courseCode: course.code,
    courseName: course.name,
    opensAt: quiz.opensAt,
    closesAt: quiz.closesAt,
    durationMin: quiz.durationMin,
    totalMarks: quiz.totalMarks,
    weight: mark ? mark.outOf : null,
    state,
    minutesLeft:
      state === "open"
        ? Math.max(
            0,
            Math.round((quiz.closesAt.getTime() - now.getTime()) / 60000),
          )
        : null,
  };
}
