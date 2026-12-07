// Owner: Huey Lym · Design: screen 25 "Course · quizzes"
import { IconClipboardText, IconStopwatch } from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import type { CourseTabPageProps } from "~/shared/course-tabs";
import { getCourseQuizzes, QUIZ_ATTEMPTS, type QuizRow } from "~/shared/data";
import { formatDate, formatDateTime } from "~/shared/dates";
import { Tag, TintCard } from "~/shared/ui";

export default async function QuizzesTab({ params }: CourseTabPageProps) {
  const { code } = await params;
  const data = await getCourseQuizzes(code);
  if (!data) notFound();

  const empty =
    data.open.length + data.upcoming.length + data.completed.length === 0;

  return (
    <div className="space-y-5 lg:max-w-3xl">
      {empty && <p className="text-meta text-muted">No quizzes yet.</p>}

      {data.open.map((q) => (
        <TintCard
          key={q.id}
          className="flex items-center justify-between gap-3 p-4"
        >
          <div className="min-w-0">
            <p className="text-caption text-blue font-bold">
              Open now · closes {formatDateTime(q.closesAt)}
            </p>
            <p className="text-body font-bold">{q.title}</p>
            <p className="text-caption text-muted">
              {q.questionCount} questions · {q.durationMin} minutes ·{" "}
              {QUIZ_ATTEMPTS} attempt
              {q.weight != null && ` · ${q.weight}%`}
            </p>
          </div>
          <Link
            href={`/quizzes/${q.id}`}
            className="rounded-button bg-blue text-caption shrink-0 px-5 py-2 font-bold text-white"
          >
            {q.attempt === "in_progress" ? "Continue" : "Start"}
          </Link>
        </TintCard>
      ))}

      <Group title="Upcoming" quizzes={data.upcoming} kind="upcoming" />
      <Group title="Completed" quizzes={data.completed} kind="completed" />
    </div>
  );
}

function Group({
  title,
  quizzes,
  kind,
}: {
  title: string;
  quizzes: QuizRow[];
  kind: "upcoming" | "completed";
}) {
  if (quizzes.length === 0) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-body font-bold">{title}</h2>
      {quizzes.map((q) => (
        <div
          key={q.id}
          className="rounded-card border-rule space-y-1 border p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-body font-bold">{q.title}</p>
            {kind === "upcoming" && q.weight != null && (
              <Tag colour="grey">{q.weight}%</Tag>
            )}
            {kind === "completed" && q.score != null ? (
              <Tag colour="green">
                {q.score} / {q.totalMarks}
              </Tag>
            ) : kind === "completed" && q.attempt === "submitted" ? (
              <Tag colour="green">Submitted</Tag>
            ) : null}
          </div>
          <p className="text-caption text-muted flex items-center gap-1">
            <IconClipboardText className="size-4" />
            {kind === "upcoming"
              ? `Opens ${formatDateTime(q.opensAt)}`
              : q.takenAt
                ? `Taken ${formatDate(q.takenAt)}`
                : `Closed ${formatDateTime(q.closesAt)}`}
          </p>
          {kind === "upcoming" ? (
            <p className="text-caption text-muted flex items-center gap-1">
              <IconStopwatch className="size-4" />
              {q.durationMin} min · {q.questionCount} questions
            </p>
          ) : (
            <p className="text-caption text-muted">
              {q.classAverage != null
                ? `Class average ${q.classAverage}`
                : `${q.questionCount} questions`}
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
