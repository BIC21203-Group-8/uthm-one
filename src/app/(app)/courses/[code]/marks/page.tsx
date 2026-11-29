// Owner: Edmund · Design: screen 14 "Course · marks"
import { notFound } from "next/navigation";

import type { CourseTabPageProps } from "~/shared/course-tabs";
import { getMyEnrollment } from "~/shared/data";
import { coursework, courseworkPercent, finalExamNeeded } from "~/shared/grades";
import type { Mark } from "~/shared/types";
import { ProgressBar } from "~/shared/ui";
import { FinalExamNeeded } from "./_components/FinalExamNeeded";

export default async function MarksTab({ params }: CourseTabPageProps) {
  const { code } = await params;
  const enrollment = await getMyEnrollment(code);
  if (!enrollment) notFound();

  const { marks, section } = enrollment;
  const cw = coursework(marks);
  const percent = courseworkPercent(marks);
  const classPercent = cw.marked > 0 ? Math.round((cw.classAverage / cw.marked) * 100) : null;
  const finalOutOf = Math.round(100 - cw.total); // the final exam is whatever coursework doesn't cover
  const categories = [...new Set(marks.map((m) => m.category))];

  // e.g. "Fri 22 Jan, 9:00 AM"
  const exam =
    section.finalExamAt &&
    `${section.finalExamAt.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ` +
      section.finalExamAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return (
    <div className="space-y-5">
      {/* Coursework so far + final exam */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-card bg-soft p-3">
          <p className="text-caption text-muted">Coursework so far</p>
          <p className="mt-1 text-card-title font-extrabold">
            {cw.score} <span className="text-caption font-medium text-muted">/ {cw.marked} marked</span>
          </p>
          {percent !== null && (
            <p className="text-caption text-muted">
              {percent}% · class average {classPercent}%
            </p>
          )}
        </div>
        <div className="rounded-card bg-soft p-3">
          <p className="text-caption text-muted">Final exam · {finalOutOf}%</p>
          <p className="mt-1 text-card-title font-extrabold">
            – <span className="text-caption font-medium text-muted">/ {finalOutOf}</span>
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
          options={["A", "A-", "B+"].map((grade) => ({ grade, needed: finalExamNeeded(marks, grade) }))}
        />
      )}

      {/* One section per category: Labs, Quizzes, Project... */}
      {categories.map((category) => {
        const items = marks.filter((m) => m.category === category);
        const cat = coursework(items);
        return (
          <section key={category}>
            <div className="flex items-baseline justify-between border-b border-rule pb-2">
              <h2 className="text-meta font-extrabold">
                {category} <span className="text-caption font-medium text-muted">{cat.total}%</span>
              </h2>
              <p className="text-meta font-extrabold">
                {cat.score} <span className="text-caption font-medium text-muted">/ {cat.marked}</span>
              </p>
            </div>
            <div className="divide-y divide-rule">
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

function MarkRow({ mark }: { mark: Mark }) {
  // e.g. "30 Nov, 11:59 PM"
  const due =
    mark.dueAt &&
    `${mark.dueAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ` +
      mark.dueAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return (
    <div className="py-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-meta font-semibold">{mark.title}</p>
          <p className="text-caption text-muted">
            {mark.score !== null ? `Class average ${mark.classAverage}` : due ? `Due ${due}` : "Not marked yet"}
          </p>
        </div>
        <p className="text-meta font-extrabold">
          {mark.score ?? "–"} <span className="text-caption font-medium text-muted">/ {mark.outOf}</span>
        </p>
      </div>
      <div className="mt-2">
        <ProgressBar percent={((mark.score ?? 0) / mark.outOf) * 100} />
      </div>
    </div>
  );
}
