// Owner: Huey Lym · Design: screen 26 "Quiz · start"
import {
  IconClock,
  IconDeviceFloppy,
  IconFlag,
  IconStopwatch,
} from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getQuiz } from "~/shared/data";
import { formatDateTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";

type Props = { params: Promise<{ id: string }> };

const MY = "Asia/Kuala_Lumpur";
const dayKey = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "short", timeZone: MY }).format(d);
const clock = (d: Date) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: MY,
  }).format(d);

function minutesText(m: number) {
  if (m < 60) return `${m} minutes from now`;
  return `${Math.floor(m / 60)} h ${m % 60} min from now`;
}

export default async function QuizStartPage({ params }: Props) {
  const { id } = await params;
  const quiz = await getQuiz(id);
  if (!quiz) notFound();

  const closesToday = dayKey(quiz.closesAt) === dayKey(new Date());
  const banner =
    quiz.state === "open"
      ? `${closesToday ? `Closes today at ${clock(quiz.closesAt)}` : `Closes ${formatDateTime(quiz.closesAt)}`}, ${minutesText(quiz.minutesLeft ?? 0)}`
      : quiz.state === "upcoming"
        ? `Opens ${formatDateTime(quiz.opensAt)}`
        : `Closed ${formatDateTime(quiz.closesAt)}`;

  const stats = [
    { label: "Marks", value: String(quiz.totalMarks) },
    { label: "Time limit", value: `${quiz.durationMin} min` },
    ...(quiz.weight != null ? [{ label: "Final mark", value: `${quiz.weight}%` }] : []),
  ];

  return (
    <div>
      <PageHeader title="Quiz" backHref={`/courses/${quiz.courseCode}/quizzes`} />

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
              ? "flex items-center gap-2 rounded-card bg-amber/10 p-3 text-meta text-amber"
              : "flex items-center gap-2 rounded-card bg-soft p-3 text-meta text-muted"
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
          <ul className="space-y-3 text-meta">
            <li className="flex gap-3">
              <IconStopwatch className="size-5 shrink-0 text-blue" />
              The timer starts when you press Start and keeps running if you leave the app.
            </li>
            <li className="flex gap-3">
              <IconDeviceFloppy className="size-5 shrink-0 text-blue" />
              Each answer saves as you go. If you lose signal, reopen the quiz to continue.
            </li>
            <li className="flex gap-3">
              <IconFlag className="size-5 shrink-0 text-blue" />
              Flag questions to come back to them before you submit.
            </li>
          </ul>
        </section>
      </div>

      <div className="sticky bottom-0 border-t border-rule bg-white px-4 py-3">
        {quiz.state === "open" ? (
          <Link
            href={`/quizzes/${quiz.id}/attempt`}
            className="flex items-center justify-center rounded-button bg-blue py-3 text-body font-bold text-white"
          >
            Start quiz
          </Link>
        ) : (
          <div className="flex items-center justify-center rounded-button bg-soft py-3 text-body font-bold text-muted">
            {quiz.state === "upcoming" ? "Not open yet" : "Quiz closed"}
          </div>
        )}
      </div>
    </div>
  );
}