// Owner: Huey Lym · Design: screens 27–29 (question, no connection, check answers, submitted, time's up)
// One page, several states: no attempt → back to the start page; in progress → the quiz;
// submitted → 29 "Quiz submitted" or 29b "Time's up". Loading a late attempt submits it (getAttemptView).
import { IconCheck, IconStopwatch } from "@tabler/icons-react";
import { notFound, redirect } from "next/navigation";

import { getAttemptView } from "~/shared/data";
import { formatDateTime } from "~/shared/dates";

import { LinkButton } from "../_components/LinkButton";
import { QuizAttempt } from "./_components/QuizAttempt";

type Props = { params: Promise<{ id: string }> };

export default async function QuizAttemptPage({ params }: Props) {
  const { id } = await params;
  const view = await getAttemptView(id);
  if (!view) notFound();

  // Starting is a POST from the start page, never a page load.
  if (view.state === "none") redirect(`/quizzes/${id}`);

  if (view.state === "in_progress") {
    return (
      <QuizAttempt
        quizId={view.quizId}
        title={view.title}
        courseName={view.courseName}
        courseCode={view.courseCode}
        questions={view.questions}
        initialAnswers={view.answers}
        secondsLeft={view.secondsLeft}
      />
    );
  }

  const rows = [
    { label: "Submitted", value: formatDateTime(view.submittedAt) },
    { label: "Answered", value: `${view.answered} of ${view.total}` },
    { label: "Time used", value: `${view.minutesUsed} min` },
    // Released straight away for now
    ...(view.score != null
      ? [{ label: "Score", value: `${view.score} / ${view.totalMarks}` }]
      : []),
  ];

  return (
    // Fills the screen above the bottom nav (main's pt-3 + pb-24) so the buttons sit at the bottom
    <div className="flex min-h-[calc(100dvh-var(--page-chrome))] flex-col gap-6 pt-10">
      <div className="space-y-3 text-center">
        {view.autoSubmitted ? (
          <span className="bg-amber-soft text-amber mx-auto flex size-20 items-center justify-center rounded-full">
            <IconStopwatch className="size-10" />
          </span>
        ) : (
          <span className="bg-green-soft text-green mx-auto flex size-20 items-center justify-center rounded-full">
            <IconCheck className="size-10" />
          </span>
        )}
        <h1 className="text-page-title font-extrabold">
          {view.autoSubmitted ? "Time's up" : "Quiz submitted"}
        </h1>
        <p className="text-meta text-muted">
          {view.autoSubmitted
            ? "Your answers were submitted automatically."
            : view.title}
        </p>
      </div>

      <div className="divide-rule rounded-card border-rule divide-y border">
        {rows.map((r) => (
          <div
            key={r.label}
            className="text-meta flex items-center justify-between px-4 py-3"
          >
            <span className="text-muted">{r.label}</span>
            <span className="font-bold">{r.value}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto flex gap-3">
        <LinkButton href={`/courses/${view.courseCode}`} variant="secondary">
          Back to course
        </LinkButton>
        <LinkButton href={`/courses/${view.courseCode}/quizzes`}>
          Done
        </LinkButton>
      </div>
    </div>
  );
}
