// Quiz attempts (screens 26–29b). Owner: Huey Lym.
//
// Rules:
//   - One attempt per student per quiz. Deadline = min(startedAt + durationMin, quiz.closesAt).
//   - An attempt still open after its deadline is submitted automatically the next time it's loaded.
//   - Option.isCorrect never leaves this file. The score is worked out here on submit and stored.
import { db } from "~/server/db";
import { quizTitleKey, rawQuizScore, round1 } from "./quizzes";
import { getCurrentStudent } from "./student";

import { getT } from "~/shared/i18n/server";
// Saves that arrive this long after the deadline still count (the request was already on its way).
const GRACE_MS = 5 * 1000;

// What the browser gets for one question: no isCorrect.
export type AttemptQuestion = {
  id: string;
  order: number;
  text: string;
  code: string | null;
  options: { id: string; label: string; text: string }[];
};

export type SavedAnswer = {
  optionId: string | null;
  flagged: boolean;
  savedAt: string; // ISO time of the last save
};

type QuizTimes = { durationMin: number; closesAt: Date };

export function attemptDeadline(startedAt: Date, quiz: QuizTimes): Date {
  return new Date(
    Math.min(
      startedAt.getTime() + quiz.durationMin * 60 * 1000,
      quiz.closesAt.getTime(),
    ),
  );
}

// A quiz from one of the student's courses this semester. Null for anyone else's quiz.
async function findMyQuiz(quizId: string, studentId: string) {
  return db.quiz.findFirst({
    where: {
      id: quizId,
      course: {
        sections: {
          some: { enrollments: { some: { studentId, grade: null } } },
        },
      },
    },
    include: { course: true, _count: { select: { questions: true } } },
  });
}

async function countCorrect(attemptId: string) {
  return db.answer.count({ where: { attemptId, option: { isCorrect: true } } });
}

// Closes an attempt. `updateMany ... submittedAt: null` so two requests can't both submit it.
async function closeAttempt(
  attemptId: string,
  submittedAt: Date,
  autoSubmitted: boolean,
) {
  const score = await countCorrect(attemptId);
  const closed = await db.attempt.updateMany({
    where: { id: attemptId, submittedAt: null },
    data: { submittedAt, autoSubmitted, score },
  });
  if (closed.count === 1) await releaseScore(attemptId, score);
}

// Scores are released straight away: copy the score into the student's coursework Mark for
// this quiz (matched by title), in final-mark points. No Mark row = nothing to update.
async function releaseScore(attemptId: string, correct: number) {
  const attempt = await db.attempt.findUniqueOrThrow({
    where: { id: attemptId },
    include: {
      quiz: { include: { _count: { select: { questions: true } } } },
    },
  });
  const { quiz } = attempt;
  if (quiz._count.questions === 0) return;

  const marks = await db.mark.findMany({
    where: {
      category: "Quizzes",
      enrollment: {
        studentId: attempt.studentId,
        grade: null,
        section: { courseId: quiz.courseId },
      },
    },
  });
  const mark = marks.find(
    (m) => quizTitleKey(m.title) === quizTitleKey(quiz.title),
  );
  if (!mark) return;

  await db.mark.update({
    where: { id: mark.id },
    data: {
      score: round1((correct / quiz._count.questions) * mark.outOf),
      dueAt: null,
    },
  });
}

// The student's attempt at a quiz, submitted automatically first if its time ran out.
async function loadMyAttempt(
  quiz: QuizTimes & { id: string },
  studentId: string,
) {
  const attempt = await db.attempt.findUnique({
    where: { studentId_quizId: { studentId, quizId: quiz.id } },
  });
  if (!attempt || attempt.submittedAt) return attempt;

  const deadline = attemptDeadline(attempt.startedAt, quiz);
  if (Date.now() <= deadline.getTime()) return attempt;

  await closeAttempt(attempt.id, deadline, true);
  return db.attempt.findUniqueOrThrow({ where: { id: attempt.id } });
}

// Score in the quiz's own marks, released as soon as the attempt is submitted
function rawScore(
  correct: number | null,
  quiz: { totalMarks: number; _count: { questions: number } },
) {
  return correct == null
    ? null
    : rawQuizScore(correct, quiz._count.questions, quiz.totalMarks);
}

// ── Start page (screen 26) ─────────────────────────────────────────────────────────────

export type MyAttemptStatus =
  | { status: "none" | "in_progress" }
  | { status: "submitted"; submittedAt: Date; score: number | null };

export async function getMyAttemptStatus(
  quizId: string,
): Promise<MyAttemptStatus> {
  const student = await getCurrentStudent();
  const quiz = await findMyQuiz(quizId, student.id);
  if (!quiz) return { status: "none" };
  const attempt = await loadMyAttempt(quiz, student.id);
  if (!attempt) return { status: "none" };
  return attempt.submittedAt
    ? {
        status: "submitted",
        submittedAt: attempt.submittedAt,
        score: rawScore(attempt.score, quiz),
      }
    : { status: "in_progress" };
}

// Creates the attempt, or finds the one already started. Never makes a second one.
export async function startAttempt(
  quizId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const t = await getT();
  const student = await getCurrentStudent();
  const quiz = await findMyQuiz(quizId, student.id);
  if (!quiz) return { ok: false, error: t("Quiz not found.") };

  const existing = await db.attempt.findUnique({
    where: { studentId_quizId: { studentId: student.id, quizId } },
  });
  if (existing) return { ok: true };

  const now = new Date();
  if (now < quiz.opensAt || now >= quiz.closesAt)
    return { ok: false, error: t("This quiz isn't open.") };
  if (quiz._count.questions === 0)
    return { ok: false, error: t("This quiz has no questions yet.") };

  // upsert so a double tap can't fail on the one-attempt rule
  await db.attempt.upsert({
    where: { studentId_quizId: { studentId: student.id, quizId } },
    create: { studentId: student.id, quizId, startedAt: now },
    update: {},
  });
  return { ok: true };
}

// ── Attempt page (screens 27–29b) ──────────────────────────────────────────────────────

const quizLabel = (title: string) => title.replace(/:\s*/, " · "); // "Quiz 3 · Forms and validation"

export async function getAttemptView(quizId: string) {
  const student = await getCurrentStudent();
  const quiz = await findMyQuiz(quizId, student.id);
  if (!quiz) return null;

  const info = {
    quizId: quiz.id,
    title: quizLabel(quiz.title),
    courseCode: quiz.course.code,
    courseName: quiz.course.name,
    total: quiz._count.questions,
  };

  const attempt = await loadMyAttempt(quiz, student.id);
  if (!attempt) return { ...info, state: "none" as const };

  if (attempt.submittedAt) {
    const answered = await db.answer.count({
      where: { attemptId: attempt.id, optionId: { not: null } },
    });
    const usedMs = attempt.submittedAt.getTime() - attempt.startedAt.getTime();
    return {
      ...info,
      state: "submitted" as const,
      submittedAt: attempt.submittedAt,
      autoSubmitted: attempt.autoSubmitted,
      answered,
      score: rawScore(attempt.score, quiz),
      totalMarks: quiz.totalMarks,
      minutesUsed: Math.min(
        quiz.durationMin,
        Math.max(1, Math.round(usedMs / 60000)),
      ),
    };
  }

  const [questions, answers] = await Promise.all([
    db.question.findMany({
      where: { quizId },
      orderBy: { order: "asc" },
      select: {
        id: true,
        order: true,
        text: true,
        code: true,
        // pick the fields one by one so isCorrect is never included
        options: {
          orderBy: { label: "asc" },
          select: { id: true, label: true, text: true },
        },
      },
    }),
    db.answer.findMany({ where: { attemptId: attempt.id } }),
  ]);

  const saved: Record<string, SavedAnswer> = {};
  for (const a of answers) {
    saved[a.questionId] = {
      optionId: a.optionId,
      flagged: a.flagged,
      savedAt: a.updatedAt.toISOString(),
    };
  }

  const deadline = attemptDeadline(attempt.startedAt, quiz);
  return {
    ...info,
    state: "in_progress" as const,
    questions: questions satisfies AttemptQuestion[],
    answers: saved,
    secondsLeft: Math.max(
      0,
      Math.floor((deadline.getTime() - Date.now()) / 1000),
    ),
  };
}

// An open attempt of the signed-in student, and its deadline. Null if there isn't one.
async function findOpenAttempt(quizId: string) {
  const student = await getCurrentStudent();
  const quiz = await findMyQuiz(quizId, student.id);
  if (!quiz) return null;
  const attempt = await db.attempt.findUnique({
    where: { studentId_quizId: { studentId: student.id, quizId } },
  });
  if (!attempt || attempt.submittedAt) return null;
  return { attempt, deadline: attemptDeadline(attempt.startedAt, quiz) };
}

export type SaveResult =
  { ok: true; savedAt: string } | { ok: false; error: "closed" | "invalid" };

export async function saveAnswer(input: {
  quizId: string;
  questionId: string;
  optionId: string | null;
  flagged: boolean;
}): Promise<SaveResult> {
  const open = await findOpenAttempt(input.quizId);
  if (!open) return { ok: false, error: "closed" };

  const { attempt, deadline } = open;
  if (Date.now() > deadline.getTime() + GRACE_MS) {
    await closeAttempt(attempt.id, deadline, true);
    return { ok: false, error: "closed" };
  }

  // The question must be in this quiz, and the option must belong to that question.
  const question = await db.question.findFirst({
    where: { id: input.questionId, quizId: input.quizId },
    select: { id: true, options: { select: { id: true } } },
  });
  if (!question) return { ok: false, error: "invalid" };
  if (input.optionId && !question.options.some((o) => o.id === input.optionId))
    return { ok: false, error: "invalid" };

  const data = { optionId: input.optionId, flagged: input.flagged };
  const answer = await db.answer.upsert({
    where: {
      attemptId_questionId: { attemptId: attempt.id, questionId: question.id },
    },
    create: { attemptId: attempt.id, questionId: question.id, ...data },
    update: data,
  });
  return { ok: true, savedAt: answer.updatedAt.toISOString() };
}

// Submits the student's attempt and stores the score. `timeout` = the timer reached 0;
// it only counts as "Time's up" if the deadline really has passed (give or take a few seconds).
export async function submitAttempt(
  quizId: string,
  reason: "manual" | "timeout",
): Promise<void> {
  const open = await findOpenAttempt(quizId);
  if (!open) return; // already submitted (maybe automatically): nothing to do

  const now = Date.now();
  const deadline = open.deadline.getTime();
  const timeUp =
    now > deadline || (reason === "timeout" && now >= deadline - GRACE_MS);

  await closeAttempt(
    open.attempt.id,
    new Date(Math.min(now, deadline)),
    timeUp,
  );
}
