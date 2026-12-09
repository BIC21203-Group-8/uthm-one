// Owner: Huey Lym · Design: screen 25 "Course · quizzes"
import { IconClipboardText, IconStopwatch } from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import type { CourseTabPageProps } from "~/shared/course-tabs";
import { getCourseQuizzes, QUIZ_ATTEMPTS, type QuizRow } from "~/shared/data";
import { formatDate, formatDateTime } from "~/shared/dates";
import { EmptyState, Tag, TintCard } from "~/shared/ui";

import { getT } from "~/shared/i18n/server";
export default async function QuizzesTab({ params }: CourseTabPageProps) {
  const t = await getT();

  const { code } = await params;
  const data = await getCourseQuizzes(code);
  if (!data) notFound();

  const empty =
    data.open.length + data.upcoming.length + data.completed.length === 0;

  return (
    <div className="space-y-5 lg:max-w-3xl">
      {empty && (
        <EmptyState
          icon={<IconClipboardText className="size-6" />}
          title={t("No quizzes yet")}
          text={t("Quizzes your lecturer sets will show up here.")}
        />
      )}

      {data.open.map((q) => (
        <TintCard
          key={q.id}
          className="flex items-center justify-between gap-3 p-4"
        >
          <div className="min-w-0">
            <p className="text-caption text-blue font-bold">
              {t("Open now · closes")} {t.date(formatDateTime(q.closesAt))}
            </p>
            <p className="text-body font-bold">{q.title}</p>
            <p className="text-caption text-muted">
              {q.questionCount} {t("questions ·")} {q.durationMin}{" "}
              {t("minutes ·")} {QUIZ_ATTEMPTS} {t("attempt")}
              {q.weight != null && ` · ${q.weight}%`}
            </p>
          </div>
          <Link
            href={`/quizzes/${q.id}`}
            className="rounded-button bg-blue text-caption shrink-0 px-5 py-2 font-bold text-white"
          >
            {q.attempt === "in_progress" ? t("Continue") : t("Start")}
          </Link>
        </TintCard>
      ))}

      <Group title={t("Upcoming")} quizzes={data.upcoming} kind="upcoming" />
      <Group title={t("Completed")} quizzes={data.completed} kind="completed" />
    </div>
  );
}

async function Group({
  title,
  quizzes,
  kind,
}: {
  title: string;
  quizzes: QuizRow[];
  kind: "upcoming" | "completed";
}) {
  const t = await getT();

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
              <Tag colour="green">{t("Submitted")}</Tag>
            ) : null}
          </div>
          <p className="text-caption text-muted flex items-center gap-1">
            <IconClipboardText className="size-4" />
            {kind === "upcoming"
              ? t("Opens {v0}", { v0: t.date(formatDateTime(q.opensAt)) })
              : q.takenAt
                ? t("Taken {v0}", { v0: t.date(formatDate(q.takenAt)) })
                : t("Closed {v0}", { v0: t.date(formatDateTime(q.closesAt)) })}
          </p>
          {kind === "upcoming" ? (
            <p className="text-caption text-muted flex items-center gap-1">
              <IconStopwatch className="size-4" />
              {q.durationMin} {t("min ·")} {q.questionCount} {t("questions")}
            </p>
          ) : (
            <p className="text-caption text-muted">
              {q.classAverage != null
                ? t("Class average {classAverage}", {
                    classAverage: q.classAverage,
                  })
                : t("{questionCount} questions", {
                    questionCount: q.questionCount,
                  })}
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
