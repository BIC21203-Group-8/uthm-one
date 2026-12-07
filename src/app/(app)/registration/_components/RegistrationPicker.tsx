"use client";

import { IconAlertTriangle, IconCheck } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { formatDate, formatTime } from "~/shared/dates";

type Course = {
  courseId: string;
  code: string;
  name: string;
  shortName: string;
  credits: number;
  category: string;
  sections: {
    id: string;
    number: number;
    schedule: string;
    capacity: number;
    seatsTaken: number;
  }[];
};
type Props = {
  courses: Course[];
  selectedCourseIds: string[];
  session: string;
  closesAt: string;
  maxCredits: number;
  seatErrors?: SeatError[];
};

function scrollToError(node: HTMLElement | null) {
  node?.scrollIntoView({ block: "center", behavior: "smooth" });
}

// A section the student picked filled up before they submitted (screen 17b).
export type SeatError = { courseId: string; lead: string; detail: string };

// Recommended for BIW Year 2 Sem 1. Co-curricular is left for the student to pick.
const DEFAULT_SELECTED = [
  "BIC10103",
  "BIC20803",
  "BIC20903",
  "BIC21203",
  "BIC22003",
  "UHB23102",
  "UQU10702",
];
const GROUPS = [
  { key: "core", label: "Core · Year 2 Sem 1" },
  { key: "elective", label: "Electives" },
  { key: "co-curricular", label: "Kokurikulum · pick 1" },
];

export function RegistrationPicker({
  courses,
  selectedCourseIds,
  session,
  closesAt,
  maxCredits,
  seatErrors = [],
}: Props) {
  const router = useRouter();
  const initial = selectedCourseIds.length
    ? selectedCourseIds
    : courses
        .filter((course) => DEFAULT_SELECTED.includes(course.code))
        .map((course) => course.courseId);
  const [selected, setSelected] = useState<string[]>(initial);
  const [error, setError] = useState("");
  // Seat errors go away once the student changes their selection.
  const [seatDismissed, setSeatDismissed] = useState(false);
  const credits = useMemo(
    () =>
      courses
        .filter((course) => selected.includes(course.courseId))
        .reduce((sum, course) => sum + course.credits, 0),
    [courses, selected],
  );

  const firstSeatCourse = seatErrors[0]?.courseId;
  function toggle(course: Course) {
    const isSelected = selected.includes(course.courseId);
    if (isSelected && course.category === "core") return;
    if (isSelected)
      setSelected(selected.filter((id) => id !== course.courseId));
    else if (course.category === "co-curricular") {
      const previous = courses.find(
        (item) =>
          item.category === "co-curricular" && selected.includes(item.courseId),
      );
      setSelected([
        ...selected.filter((id) => id !== previous?.courseId),
        course.courseId,
      ]);
    } else setSelected([...selected, course.courseId]);
    setError("");
    setSeatDismissed(true);
  }

  return (
    <div className="-mt-1 flex min-h-[calc(100dvh-8rem)] flex-col">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-caption text-muted">Step 1 of 3</span>
        <span className="text-caption text-muted">{session}</span>
      </div>
      <div className="mb-1 flex items-center justify-between">
        <p className="text-caption text-muted">
          Credits · closes {formatDate(new Date(closesAt), true)} ·{" "}
          {formatTime(new Date(closesAt))}
        </p>
        <p className="text-caption font-bold">
          {credits} of {maxCredits} max
        </p>
      </div>
      <div className="bg-soft mb-3 h-2 overflow-hidden rounded-full">
        <div
          className={`h-full rounded-full ${credits > maxCredits ? "bg-red" : "bg-blue"}`}
          style={{ width: `${Math.min((credits / maxCredits) * 100, 100)}%` }}
        />
      </div>

      <div className="flex-1 space-y-3 pb-2">
        {GROUPS.map((group) => {
          const list = courses.filter(
            (course) => course.category === group.key,
          );
          if (!list.length) return null;
          return (
            <section key={group.key}>
              <h2 className="text-caption text-muted mb-1 font-bold">
                {group.label}
              </h2>
              <div className="divide-rule divide-y">
                {list.map((course) => {
                  const chosen = selected.includes(course.courseId);
                  const capacity = course.sections.reduce(
                    (sum, section) => sum + section.capacity,
                    0,
                  );
                  const available = course.sections.reduce(
                    (sum, section) =>
                      sum + Math.max(0, section.capacity - section.seatsTaken),
                    0,
                  );
                  const full = available === 0;
                  return (
                    <div key={course.courseId}>
                      <button
                        type="button"
                        disabled={full && !chosen}
                        onClick={() => toggle(course)}
                        className="flex min-h-[66px] w-full items-center gap-3 py-1.5 text-left disabled:opacity-50"
                      >
                        <span
                          className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] ${chosen ? "bg-blue text-white" : "border-rule border bg-white text-transparent"}`}
                        >
                          <IconCheck className="size-3.5" stroke={3} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="text-caption block truncate font-bold">
                            {course.name}
                          </span>
                          <span className="text-caption text-muted block">
                            {course.code} · {course.sections.length}{" "}
                            {course.sections.length === 1
                              ? "section"
                              : "sections"}
                          </span>
                          <span
                            className={`block text-[11px] font-bold ${full ? "text-red" : available < 10 ? "text-amber" : "text-green"}`}
                          >
                            {full
                              ? `Full · ${capacity} of ${capacity}`
                              : `${available} of ${capacity} seats left`}
                          </span>
                        </span>
                        <span className="text-caption shrink-0 font-bold">
                          {course.credits} cr
                        </span>
                      </button>
                      {!seatDismissed &&
                        seatErrors
                          .filter((item) => item.courseId === course.courseId)
                          .map((item, index) => (
                            <p
                              key={item.lead}
                              ref={
                                index === 0 &&
                                course.courseId === firstSeatCourse
                                  ? scrollToError
                                  : undefined
                              }
                              role="alert"
                              className="rounded-card bg-red-soft text-caption text-red mb-3 flex gap-2 p-3"
                            >
                              <IconAlertTriangle className="size-5 shrink-0" />
                              <span>
                                <strong className="font-bold">
                                  {item.lead}
                                </strong>{" "}
                                {item.detail}
                              </span>
                            </p>
                          ))}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-caption text-red pb-1">
          {error}
        </p>
      )}
      <footer className="border-rule sticky bottom-0 -mx-4 flex items-center gap-3 border-t bg-white px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-meta truncate font-extrabold">
            {selected.length} courses · {credits} credits
          </p>
          <p className="text-caption text-muted">
            Sections are fitted on the next step
          </p>
        </div>
        <button
          type="button"
          disabled={credits > maxCredits || !selected.length}
          onClick={() => {
            if (credits > maxCredits)
              return setError("Your selection is over the credit limit.");
            if (
              !selected.some(
                (id) =>
                  courses.find((course) => course.courseId === id)?.category ===
                  "co-curricular",
              )
            )
              return setError("Choose one co-curricular course to continue.");
            router.push(
              `/registration/timetable?courses=${encodeURIComponent(selected.join(","))}`,
            );
          }}
          className="rounded-button bg-blue text-caption disabled:bg-rule h-11 shrink-0 px-5 font-bold text-white"
        >
          Fit timetable
        </button>
      </footer>
    </div>
  );
}
