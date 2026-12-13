"use client";

import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Appear } from "~/shared/ui";
import { useFormStatus } from "react-dom";

import { registerCoursesAction } from "../actions";

import { useT } from "~/shared/i18n/client";
type TimetableCourse = {
  courseId: string;
  code: string;
  name: string;
  credits: number;
  sectionId: string;
  sectionNumber: number;
  schedule: string;
};
type CourseOption = {
  courseId: string;
  code: string;
  name: string;
  credits: number;
  sections: {
    id: string;
    number: number;
    schedule: string;
    capacity: number;
    seatsTaken: number;
  }[];
};
type Preference = "early" | "friday" | "gaps";
type Props = {
  choices: TimetableCourse[][];
  courses: CourseOption[];
  session: string;
  error?: string;
  registered?: boolean; // already registered: show the saved timetable, no Register button
};
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const COLOURS = [
  "bg-blue-soft text-blue",
  "bg-green-soft text-green",
  "bg-amber-soft text-amber",
  "bg-purple-soft text-purple",
  "bg-red-soft text-red",
];

function parts(schedule: string) {
  const match = schedule.match(
    /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{1,2}):(\d{2})\s+(AM|PM),\s*(.+)$/i,
  );
  if (!match) return null;
  let hour = Number(match[2]);
  if (match[4]!.toUpperCase() === "PM" && hour !== 12) hour += 12;
  if (match[4]!.toUpperCase() === "AM" && hour === 12) hour = 0;
  return {
    day: match[1]!,
    minute: hour * 60 + Number(match[3]),
    venue: match[5]!,
  };
}

function stats(choice: TimetableCourse[]) {
  const loads = new Map<string, number[]>();
  choice.forEach((course) => {
    const meeting = parts(course.schedule);
    if (meeting)
      loads.set(meeting.day, [
        ...(loads.get(meeting.day) ?? []),
        meeting.minute,
      ]);
  });
  let gaps = 0;
  for (const values of loads.values()) {
    const sorted = values.sort((a, b) => a - b);
    gaps += sorted
      .slice(1)
      .reduce(
        (sum, time, index) => sum + Math.max(0, time - sorted[index]! - 120),
        0,
      );
  }
  const early = choice.filter(
    (course) => (parts(course.schedule)?.minute ?? 999) < 9 * 60,
  ).length;
  const fridayFree = !loads.has("Fri");
  return { gaps, early, fridayFree };
}

// Disabled with "Registering…" from the tap until the server has answered and the page changes
function RegisterButton({ disabled }: { disabled: boolean }) {
  const t = useT();

  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending}
      className="rounded-button bg-blue text-caption disabled:bg-rule disabled:text-muted h-11 px-5 font-bold text-white transition-[scale,background-color] enabled:active:scale-[.97]"
    >
      {pending ? t("Registering…") : t("Register")}
    </button>
  );
}

export function TimetableChooser({
  choices,
  courses,
  session,
  error,
  registered = false,
}: Props) {
  const t = useT();

  const [preference, setPreference] = useState<Preference>("friday");
  const [index, setIndex] = useState(0);
  const ranked = useMemo(
    () =>
      [...choices].sort((a, b) => {
        const x = stats(a),
          y = stats(b);
        if (preference === "early")
          return (
            x.early - y.early ||
            Number(y.fridayFree) - Number(x.fridayFree) ||
            x.gaps - y.gaps
          );
        if (preference === "gaps")
          return (
            x.gaps - y.gaps ||
            x.early - y.early ||
            Number(y.fridayFree) - Number(x.fridayFree)
          );
        return (
          Number(y.fridayFree) - Number(x.fridayFree) ||
          x.early - y.early ||
          x.gaps - y.gaps
        );
      }),
    [choices, preference],
  );
  const current = ranked[index] ?? [];
  const credits = courses.reduce((sum, course) => sum + course.credits, 0);
  const summary = stats(current);
  const full = !ranked.length;
  const errorText =
    error === "closed"
      ? t("Registration for this semester has closed.")
      : error === "already-registered"
        ? t("You have already registered for this semester.")
        : error === "credit-limit"
          ? t("Your selection is over the semester credit limit.")
          : error === "co-curricular"
            ? t("Choose one co-curricular course to continue.")
            : error
              ? t(
                  "Registration could not be completed. Review your course choices.",
                )
              : "";

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-caption text-muted">
          {t("Step 2 of 3 ·")} {session}
        </span>
        <span className="text-caption text-muted">
          {courses.length} {t("courses ·")} {credits} {t("credits")}
        </span>
      </div>
      <Appear show={!!errorText}>
        <p
          role="alert"
          className="text-caption text-red rounded-card bg-red-soft mb-3 p-3"
        >
          {errorText}
        </p>
      </Appear>
      {full ? (
        <div className="flex flex-1 items-center justify-center text-center">
          <div>
            <p className="text-meta font-bold">
              {t("No clash-free timetable found")}
            </p>
            <p className="text-caption text-muted mt-1">
              {t("Go back and change your course choices.")}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-meta font-extrabold">
                {t("Option")} {index + 1} {t("of")} {ranked.length}
              </p>
              <p className="text-caption text-muted">
                {t("Best match for your preferences")}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label={t("Previous timetable")}
                onClick={() =>
                  setIndex((index + ranked.length - 1) % ranked.length)
                }
                className="border-rule flex size-9 items-center justify-center rounded-full border"
              >
                <IconChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label={t("Next timetable")}
                onClick={() => setIndex((index + 1) % ranked.length)}
                className="border-rule flex size-9 items-center justify-center rounded-full border"
              >
                <IconChevronRight className="size-5" />
              </button>
            </div>
          </div>
          <div className="mb-3 grid grid-cols-3 gap-2">
            {(["early", "friday", "gaps"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setPreference(item);
                  setIndex(0);
                }}
                className={`rounded-full border px-2 py-2 text-[11px] font-bold ${preference === item ? "border-blue-rule bg-blue-soft text-blue" : "border-rule text-muted"}`}
              >
                {preference === item && (
                  <IconCheck className="mr-1 inline size-3" />
                )}
                {item === "early"
                  ? t("No 8 AM")
                  : item === "friday"
                    ? t("Friday free")
                    : t("Fewest gaps")}
              </button>
            ))}
          </div>

          <div className="mb-2 grid grid-cols-[30px_repeat(5,minmax(0,1fr))] gap-1 text-center">
            <span />
            {DAYS.map((day) => (
              <span
                key={day}
                className="text-caption text-muted border-rule border-b pb-1 font-bold"
              >
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-[30px_repeat(5,minmax(0,1fr))] gap-1">
            <div className="text-muted grid h-[320px] grid-rows-10 text-[10px]">
              {[
                "8a",
                "9a",
                "10a",
                "11a",
                "12p",
                "1p",
                "2p",
                "3p",
                "4p",
                "5p",
              ].map((time) => (
                <span key={time} className="-mt-2 text-right">
                  {time}
                </span>
              ))}
            </div>
            {DAYS.map((day) => (
              <div
                key={day}
                className="border-rule relative h-[320px] border-t bg-white"
              >
                {Array.from({ length: 10 }, (_, row) => (
                  <span
                    key={row}
                    className="border-rule/60 absolute inset-x-0 border-b"
                    style={{ top: `${row * 32}px` }}
                  />
                ))}
                {!current.some((item) => parts(item.schedule)?.day === day) && (
                  <div className="bg-soft absolute inset-0 flex items-center justify-center">
                    <span className="text-caption text-muted -rotate-90 font-bold whitespace-nowrap">
                      {t("Free day")}
                    </span>
                  </div>
                )}
                {current
                  .filter((item) => parts(item.schedule)?.day === day)
                  .map((item) => {
                    const meeting = parts(item.schedule)!;
                    const top = Math.max(
                      0,
                      ((meeting.minute - 8 * 60) * 32) / 60,
                    );
                    return (
                      <div
                        key={item.sectionId}
                        style={{ top, height: 64 }}
                        className={`absolute inset-x-0.5 z-10 overflow-hidden rounded-md p-1 text-[9px] leading-tight ${COLOURS[courses.findIndex((course) => course.courseId === item.courseId) % COLOURS.length]}`}
                      >
                        <span className="block font-extrabold">
                          {item.code}
                        </span>
                        <span className="block">{meeting.venue}</span>
                        <span className="block">
                          {t("Sec")} {item.sectionNumber}
                        </span>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-card bg-soft p-2">
              <p className="text-meta font-extrabold">0</p>
              <p className="text-muted text-[10px]">{t("clashes")}</p>
            </div>
            <div className="rounded-card bg-soft p-2">
              <p className="text-meta font-extrabold">
                {Math.round(summary.gaps / 60)} h
              </p>
              <p className="text-muted text-[10px]">{t("gaps a week")}</p>
            </div>
            <div className="rounded-card bg-soft p-2">
              <p className="text-meta font-extrabold">
                {summary.fridayFree ? t("Fri") : "—"}
              </p>
              <p className="text-muted text-[10px]">
                {summary.fridayFree ? t("free day") : t("Friday class")}
              </p>
            </div>
          </div>
        </>
      )}
      <footer className="border-rule sticky bottom-0 -mx-4 mt-auto flex items-center gap-3 border-t bg-white px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-meta truncate font-extrabold">
            {courses.length} {t("courses ·")} {credits} {t("credits")}
          </p>
          <p className="text-caption text-muted">
            {t("Seats are confirmed when you register")}
          </p>
        </div>
        {registered ? (
          <Link
            href="/home"
            className="rounded-button bg-blue text-caption flex h-11 items-center px-5 font-bold text-white"
          >
            {t("Done")}
          </Link>
        ) : (
          <form action={registerCoursesAction}>
            <input
              type="hidden"
              name="courses"
              value={courses.map((course) => course.courseId).join(",")}
            />
            {current.map((item) => (
              <input
                key={item.sectionId}
                type="hidden"
                name="sectionIds"
                value={item.sectionId}
              />
            ))}
            <RegisterButton disabled={full} />
          </form>
        )}
      </footer>
    </div>
  );
}
