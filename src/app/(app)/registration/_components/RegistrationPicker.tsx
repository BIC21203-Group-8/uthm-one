"use client";

import { IconAlertTriangle, IconCheck } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Appear } from "~/shared/ui";

import { formatDate, formatTime } from "~/shared/dates";

import { useT } from "~/shared/i18n/client";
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
  const t = useT();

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

  // Which group the current error is about (outlined in red above)
  const problemGroup = error.includes("co-curricular") ? "co-curricular" : "";
  function fail(message: string, group?: string) {
    setError(message);
    if (group)
      document
        .getElementById(`group-${group}`)
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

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
        <span className="text-caption text-muted">{t("Step 1 of 3")}</span>
        <span className="text-caption text-muted">{session}</span>
      </div>
      <div className="mb-1 flex items-center justify-between">
        <p className="text-caption text-muted">
          {t("Credits · closes")} {t.date(formatDate(new Date(closesAt), true))}{" "}
          · {t.date(formatTime(new Date(closesAt)))}
        </p>
        <p className="text-caption font-bold">
          {credits} {t("of")} {maxCredits} {t("max")}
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
            <section
              key={group.key}
              id={`group-${group.key}`}
              // The group the error is about gets a red outline, so it's clear what to fix
              className={`scroll-mt-4 ${group.key === problemGroup ? "rounded-card outline-red bg-red-soft/40 px-3 py-2 outline-2" : ""}`}
            >
              <h2
                className={`text-caption mb-1 font-bold ${group.key === problemGroup ? "text-red" : "text-muted"}`}
              >
                {t(group.label)}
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
                              ? t("section")
                              : t("sections")}
                          </span>
                          <span
                            className={`block text-[11px] font-bold ${full ? "text-red" : available < 10 ? "text-amber" : "text-green"}`}
                          >
                            {full
                              ? t("Full · {capacity} of {v1}", {
                                  capacity,
                                  v1: capacity,
                                })
                              : t("{available} of {capacity} seats left", {
                                  available,
                                  capacity,
                                })}
                          </span>
                        </span>
                        <span className="text-caption shrink-0 font-bold">
                          {course.credits} {t("cr")}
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

      <footer className="border-rule sticky bottom-0 -mx-4 border-t bg-white px-4 py-3">
        <Appear show={!!error}>
          <p
            role="alert"
            className="rounded-card bg-red-soft text-meta text-red mb-3 flex items-start gap-2 p-3 font-bold"
          >
            <IconAlertTriangle className="size-5 shrink-0" />
            {error}
          </p>
        </Appear>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-meta truncate font-extrabold">
              {selected.length} {t("courses ·")} {credits} {t("credits")}
            </p>
            <p className="text-caption text-muted">
              {t("Sections are fitted on the next step")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!selected.length)
                return fail(t("Pick at least one course to continue."));
              if (credits > maxCredits)
                return fail(
                  t(
                    "You picked {credits} credits. The limit is {maxCredits}, so remove a course.",
                    { credits, maxCredits },
                  ),
                );
              if (
                !selected.some(
                  (id) =>
                    courses.find((course) => course.courseId === id)
                      ?.category === "co-curricular",
                )
              )
                return fail(
                  t("Choose one co-curricular course to continue."),
                  "co-curricular",
                );
              router.push(
                `/registration/timetable?courses=${encodeURIComponent(selected.join(","))}`,
              );
            }}
            className="rounded-button bg-blue text-caption hover:bg-blue/90 h-11 shrink-0 px-5 font-bold text-white active:scale-95"
          >
            {t("Fit timetable")}
          </button>
        </div>
      </footer>
    </div>
  );
}
