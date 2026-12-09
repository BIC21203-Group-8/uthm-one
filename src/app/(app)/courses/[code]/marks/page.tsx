// Owner: Edmund · Design: screen 14 "Course · marks"
import { notFound } from "next/navigation";

import type { CourseTabPageProps } from "~/shared/course-tabs";
import { getMyEnrollment } from "~/shared/data";
import { dayLabel, formatDateTime, formatTime } from "~/shared/dates";
import {
  coursework,
  courseworkPercent,
  finalExamNeeded,
} from "~/shared/grades";
import type { Mark } from "~/shared/types";
import { ProgressBar } from "~/shared/ui";
import { FinalExamNeeded } from "./_components/FinalExamNeeded";

import { getT } from "~/shared/i18n/server";
export default async function MarksTab({ params }: CourseTabPageProps) {
  const t = await getT();

  const { code } = await params;
  const enrollment = await getMyEnrollment(code);
  if (!enrollment) notFound();

  const { marks, section } = enrollment;
  const cw = coursework(marks);
  const percent = courseworkPercent(marks);
  const classPercent =
    cw.marked > 0 ? Math.round((cw.classAverage / cw.marked) * 100) : null;
  const finalOutOf = Math.round(100 - cw.total); // the final exam is whatever coursework doesn't cover
  const categories = [...new Set(marks.map((m) => m.category))];

  const exam =
    section.finalExamAt && t.date(formatDateTime(section.finalExamAt)); // "Fri 22 Jan, 9:00 AM"

  return (
    <div className="space-y-5 lg:max-w-3xl">
      {/* Coursework so far + final exam */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-card bg-soft p-3">
          <p className="text-caption text-muted">{t("Coursework so far")}</p>
          <p className="text-card-title mt-1 font-extrabold">
            {cw.score}{" "}
            <span className="text-caption text-muted font-medium">
              / {cw.marked} {t("marked")}
            </span>
          </p>
          {percent !== null && (
            <p className="text-caption text-muted">
              {percent}
              {t("% · class average")} {classPercent}%
            </p>
          )}
        </div>
        <div className="rounded-card bg-soft p-3">
          <p className="text-caption text-muted">
            {t("Final exam ·")} {finalOutOf}%
          </p>
          <p className="text-card-title mt-1 font-extrabold">
            –{" "}
            <span className="text-caption text-muted font-medium">
              / {finalOutOf}
            </span>
          </p>
          {exam && (
            <p className="text-caption text-muted">
              {exam} · {section.finalExamVenue}
            </p>
          )}
        </div>
      </div>

      {percent !== null && (
        <FinalExamNeeded
          outOf={finalOutOf}
          options={["A", "A-", "B+"].map((grade) => ({
            grade,
            needed: finalExamNeeded(marks, grade),
          }))}
        />
      )}

      {/* One section per category: Labs, Quizzes, Project... */}
      {categories.map((category) => {
        const items = marks.filter((m) => m.category === category);
        const cat = coursework(items);
        return (
          <section key={category}>
            <div className="border-rule flex items-baseline justify-between border-b pb-2">
              <h2 className="text-meta font-extrabold">
                {t(category)}{" "}
                <span className="text-caption text-muted font-medium">
                  {cat.total}%
                </span>
              </h2>
              <p className="text-meta font-extrabold">
                {cat.score}{" "}
                <span className="text-caption text-muted font-medium">
                  / {cat.marked}
                </span>
              </p>
            </div>
            <div className="divide-rule divide-y">
              {items.map((mark) => (
                <MarkRow key={mark.id} mark={mark} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

async function MarkRow({ mark }: { mark: Mark }) {
  const t = await getT();

  // "tomorrow, 11:59 PM" or "Fri, 11:59 PM" or "21 Dec, 11:59 PM"
  const day = mark.dueAt && t.date(dayLabel(mark.dueAt));
  const due =
    mark.dueAt &&
    `${day === "Today" || day === "Tomorrow" ? day.toLowerCase() : day}, ${t.date(formatTime(mark.dueAt))}`;

  return (
    <div className="py-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-meta truncate font-semibold">{mark.title}</p>
          <p className="text-caption text-muted">
            {mark.score !== null
              ? t("Class average {classAverage}", {
                  classAverage: mark.classAverage,
                })
              : due
                ? t("Due {due}", { due })
                : t("Not marked yet")}
          </p>
        </div>
        <p className="text-meta font-extrabold">
          {mark.score ?? "–"}{" "}
          <span className="text-caption text-muted font-medium">
            / {mark.outOf}
          </span>
        </p>
      </div>
      <div className="mt-2">
        <ProgressBar percent={((mark.score ?? 0) / mark.outOf) * 100} />
      </div>
    </div>
  );
}
