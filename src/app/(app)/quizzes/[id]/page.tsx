// Owner: Huey Lym · Design: screen 26 "Quiz · start"
import {
  IconCircleCheck,
  IconClock,
  IconDeviceFloppy,
  IconFlag,
  IconStopwatch,
} from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { getMyAttemptStatus, getQuiz, QUIZ_ATTEMPTS } from "~/shared/data";
import {
  daysFromToday,
  formatDateTime,
  formatMinutes,
  formatTime,
} from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Button, SubmitButton } from "~/shared/ui";

import { LinkButton } from "./_components/LinkButton";
import { startQuizAction } from "./actions";

import { getT } from "~/shared/i18n/server";
type Props = { params: Promise<{ id: string }> };

// "38 minutes from now" as in the design; longer waits as "3h 57m" / "1d 9h", same as Home
function minutesText(m: number) {
  if (m < 60) return `${m} ${m === 1 ? "minute" : "minutes"} from now`;
  return `${formatMinutes(m)} from now`;
}

export default async function QuizStartPage({ params }: Props) {
  const t = await getT();

  const { id } = await params;
  const quiz = await getQuiz(id);
  if (!quiz) notFound();
  const attempt = await getMyAttemptStatus(quiz.id);

  const stats = [
    { label: t("Questions"), value: String(quiz.questionCount) },
    {
      label: t("Time limit"),
      value: t("{minutes} min", { minutes: quiz.durationMin }),
    },
    { label: t("Attempts"), value: String(QUIZ_ATTEMPTS) },
  ];

  return (
    <div>
      <PageHeader
        title={t("Quiz")}
        backHref={`/courses/${quiz.courseCode}/quizzes`}
      />

      <div className="space-y-4">
        <div className="space-y-1">
          <p className="text-caption text-muted">
            {quiz.courseCode} {quiz.courseName}
            {quiz.weight != null &&
              t(" · {weight}% of final mark", { weight: quiz.weight })}
          </p>
          <h1 className="text-heading font-extrabold">{quiz.title}</h1>
        </div>

        {attempt.status === "submitted" ? (
          <div className="rounded-card bg-green-soft text-meta text-green flex items-center gap-2 p-3">
            <IconCircleCheck className="size-5 shrink-0" />
            <span>
              {t("Submitted")}{" "}
              <b>{t.date(formatDateTime(attempt.submittedAt))}</b>
              {attempt.score != null && (
                <>
                  {" "}
                  {t("· Score")}{" "}
                  <b>
                    {attempt.score} / {quiz.totalMarks}
                  </b>
                </>
              )}
            </span>
          </div>
        ) : quiz.state === "closed" && quiz.score != null ? (
          <div className="rounded-card bg-green-soft text-meta text-green flex items-center gap-2 p-3">
            <IconCircleCheck className="size-5 shrink-0" />
            <span>
              {t("Your mark")}{" "}
              <b>
                {quiz.score} / {quiz.totalMarks}
              </b>
              {quiz.classAverage != null &&
                ` · ${t("Class average {classAverage}", { classAverage: quiz.classAverage })}`}
            </span>
          </div>
        ) : quiz.state === "open" ? (
          <div className="rounded-card bg-amber-soft text-meta text-amber flex items-center gap-2 p-3">
            <IconClock className="size-5 shrink-0" />
            <span>
              {daysFromToday(quiz.closesAt) === 0
                ? t("Closes today at ")
                : t("Closes ")}
              <b>
                {daysFromToday(quiz.closesAt) === 0
                  ? t.date(formatTime(quiz.closesAt))
                  : t.date(formatDateTime(quiz.closesAt))}
              </b>
              , {minutesText(quiz.minutesLeft ?? 0)}
            </span>
          </div>
        ) : (
          <div className="rounded-card bg-soft text-meta text-muted flex items-center gap-2 p-3">
            <IconClock className="size-5 shrink-0" />
            <span>
              {quiz.state === "upcoming"
                ? t("Opens {v0}", { v0: t.date(formatDateTime(quiz.opensAt)) })
                : t("Closed {v0}", {
                    v0: t.date(formatDateTime(quiz.closesAt)),
                  })}
            </span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-card bg-soft p-3">
              <p className="text-caption text-muted">{s.label}</p>
              <p className="text-card-title font-extrabold">{s.value}</p>
            </div>
          ))}
        </div>

        <section className="space-y-3">
          <h2 className="text-body font-bold">{t("Before you start")}</h2>
          <ul className="text-meta space-y-3">
            <li className="flex gap-3">
              <IconStopwatch className="text-blue size-5 shrink-0" />
              {t(
                "The timer starts when you press Start and keeps running if you leave the app.",
              )}
            </li>
            <li className="flex gap-3">
              <IconDeviceFloppy className="text-blue size-5 shrink-0" />
              {t(
                "Each answer saves as you go. If you lose signal, reopen the quiz to continue.",
              )}
            </li>
            <li className="flex gap-3">
              <IconFlag className="text-blue size-5 shrink-0" />
              {t("Flag questions to come back to them before you submit.")}
            </li>
          </ul>
        </section>

        {/* In normal flow, not sticky: the bottom nav is always there. */}
        <div className="border-rule border-t pt-4">
          {attempt.status === "submitted" ? (
            <LinkButton href={`/quizzes/${quiz.id}/attempt`}>
              {t("View submission")}
            </LinkButton>
          ) : attempt.status === "in_progress" ? (
            <LinkButton href={`/quizzes/${quiz.id}/attempt`}>
              {t("Continue quiz")}
            </LinkButton>
          ) : quiz.state !== "open" ? (
            <Button disabled>
              {quiz.state === "upcoming" ? t("Not open yet") : t("Quiz closed")}
            </Button>
          ) : quiz.questionCount === 0 ? (
            <div className="space-y-2">
              <Button disabled>{t("Start quiz")}</Button>
              <p className="text-caption text-muted text-center">
                {t("This quiz has no questions yet.")}
              </p>
            </div>
          ) : (
            <form action={startQuizAction}>
              <input type="hidden" name="quizId" value={quiz.id} />
              <SubmitButton pendingText={t("Starting…")}>
                {t("Start quiz")}
              </SubmitButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
