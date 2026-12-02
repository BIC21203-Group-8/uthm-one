// Owner: Huey Lym · Design: screen 26 "Quiz · start"
import {
  IconClock,
  IconDeviceFloppy,
  IconFlag,
  IconStopwatch,
} from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getQuiz, QUIZ_ATTEMPTS } from "~/shared/data";
import {
  daysFromToday,
  formatDateTime,
  formatTime,
  timeLeft,
} from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";

type Props = { params: Promise<{ id: string }> };

// "38 minutes from now" as in the design; longer waits use the shared "9h" / "1d 9h" style
function minutesText(m: number, closesAt: Date) {
  if (m < 60) return `${m} minutes from now`;
  return `${timeLeft(closesAt)} from now`;
}

export default async function QuizStartPage({ params }: Props) {
  const { id } = await params;
  const quiz = await getQuiz(id);
  if (!quiz) notFound();

  const closesToday = daysFromToday(quiz.closesAt) === 0;
  const banner =
    quiz.state === "open" ? (
      <>
        {closesToday ? "Closes today at " : "Closes "}
        <b>
          {closesToday
            ? formatTime(quiz.closesAt)
            : formatDateTime(quiz.closesAt)}
        </b>
        , {minutesText(quiz.minutesLeft ?? 0, quiz.closesAt)}
      </>
    ) : quiz.state === "upcoming" ? (
      `Opens ${formatDateTime(quiz.opensAt)}`
    ) : (
      `Closed ${formatDateTime(quiz.closesAt)}`
    );

  const stats = [
    { label: "Marks", value: String(quiz.totalMarks) },
    { label: "Time limit", value: `${quiz.durationMin} min` },
    { label: "Attempts", value: String(QUIZ_ATTEMPTS) },
  ];

  return (
    <div>
      <PageHeader
        title="Quiz"
        backHref={`/courses/${quiz.courseCode}/quizzes`}
      />

      <div className="space-y-4 px-4 pb-6">
        <div className="space-y-1">
          <p className="text-meta text-muted">
            {quiz.courseCode} {quiz.courseName}
            {quiz.weight != null && ` · ${quiz.weight}% of final mark`}
          </p>
          <h1 className="text-heading font-extrabold">{quiz.title}</h1>
        </div>

        <div
          className={
            quiz.state === "open"
              ? "rounded-card bg-amber/10 text-meta text-amber flex items-center gap-2 p-3"
              : "rounded-card bg-soft text-meta text-muted flex items-center gap-2 p-3"
          }
        >
          <IconClock className="size-5 shrink-0" />
          <span>{banner}</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-card bg-soft p-3">
              <p className="text-caption text-muted">{s.label}</p>
              <p className="text-card-title font-extrabold">{s.value}</p>
            </div>
          ))}
        </div>

        <section className="space-y-3">
          <h2 className="text-body font-bold">Before you start</h2>
          <ul className="text-meta space-y-3">
            <li className="flex gap-3">
              <IconStopwatch className="text-blue size-5 shrink-0" />
              The timer starts when you press Start and keeps running if you
              leave the app.
            </li>
            <li className="flex gap-3">
              <IconDeviceFloppy className="text-blue size-5 shrink-0" />
              Each answer saves as you go. If you lose signal, reopen the quiz
              to continue.
            </li>
            <li className="flex gap-3">
              <IconFlag className="text-blue size-5 shrink-0" />
              Flag questions to come back to them before you submit.
            </li>
          </ul>
        </section>
      </div>

      <div className="border-rule sticky bottom-0 border-t bg-white px-4 py-3">
        {quiz.state === "open" ? (
          <Link
            href={`/quizzes/${quiz.id}/attempt`}
            className="rounded-button bg-blue text-body flex items-center justify-center py-3 font-bold text-white"
          >
            Start quiz
          </Link>
        ) : (
          <div className="rounded-button bg-soft text-body text-muted flex items-center justify-center py-3 font-bold">
            {quiz.state === "upcoming" ? "Not open yet" : "Quiz closed"}
          </div>
        )}
      </div>
    </div>
  );
}
