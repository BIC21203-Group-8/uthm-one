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
  questionCount: number;
  weight: number | null; // % of the final mark, from Mark.outOf
  score: number | null; // raw score out of totalMarks
  classAverage: number | null; // raw, out of totalMarks
  attempt: "none" | "in_progress" | "submitted"; // the student's own attempt
  takenAt: Date | null; // when the student submitted it
};

// "Quiz 2: JavaScript" and "Quiz 2 · JavaScript" count as the same title.
export const quizTitleKey = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]/g, "");
const key = quizTitleKey;
export const round1 = (n: number) => Math.round(n * 10) / 10;

// An attempt's score (correct answers) in the quiz's own marks: 12 of 15 questions on a 20-mark quiz = 16.
export function rawQuizScore(
  correct: number,
  questionCount: number,
  totalMarks: number,
) {
  return questionCount > 0 ? round1((correct / questionCount) * totalMarks) : 0;
}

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
      include: {
        attempts: { where: { studentId: student.id } },
        _count: { select: { questions: true } },
      },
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
    const mine = q.attempts[0];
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
      questionCount: q._count.questions,
      weight: mark ? mark.outOf : null,
      // Released as soon as it's submitted. The Mark gets it too (closeAttempt), but a quiz
      // with no Mark row in the coursework still shows its score from the attempt.
      score:
        toRaw(mark?.score) ??
        (mine?.submittedAt && mine.score != null
          ? rawQuizScore(mine.score, q._count.questions, q.totalMarks)
          : null),
      classAverage: toRaw(mark?.classAverage),
      attempt: !mine ? "none" : mine.submittedAt ? "submitted" : "in_progress",
      takenAt: mine?.submittedAt ?? null,
    };
  });

  // A quiz the student has submitted is completed for them, even while it's still open for others.
  const done = (r: QuizRow) => r.closesAt <= now || r.attempt === "submitted";
  const doneAt = (r: QuizRow) => (r.takenAt ?? r.closesAt).getTime();

  return {
    open: rows.filter((r) => r.opensAt <= now && !done(r)),
    upcoming: rows.filter((r) => r.opensAt > now),
    completed: rows.filter(done).sort((a, b) => doneAt(b) - doneAt(a)),
  };
}
// One quiz for quizzes/[id] (screen 26). Null if it isn't in one of the student's own courses.
export async function getQuiz(id: string) {
  const quiz = await db.quiz.findUnique({
    where: { id },
    include: { course: true, _count: { select: { questions: true } } },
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
  // Mark scores are in final-mark points; the quiz page shows raw marks.
  const toRaw = (v: number | null | undefined) =>
    mark && v != null && mark.outOf > 0
      ? round1((v / mark.outOf) * quiz.totalMarks)
      : null;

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
    questionCount: quiz._count.questions,
    weight: mark ? mark.outOf : null,
    score: toRaw(mark?.score), // from the coursework marks, for quizzes taken before this app
    classAverage: toRaw(mark?.classAverage),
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
