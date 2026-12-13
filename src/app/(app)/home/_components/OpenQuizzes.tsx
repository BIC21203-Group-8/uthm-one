"use client"; // tracks which card is showing, for the dots

import {
  IconChevronLeft,
  IconChevronRight,
  IconClipboardText,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { formatMinutes } from "~/shared/dates";

import { useT } from "~/shared/i18n/client";
type OpenQuiz = {
  id: string;
  title: string;
  courseCode: string;
  started: boolean;
  minutesLeft: number;
};

// The open-quiz reminder on Home. One quiz is a single card, as in the design.
// More than one becomes a carousel: one card at a time. Swipe, or use the arrows or dots underneath.
export function OpenQuizzes({ quizzes }: { quizzes: OpenQuiz[] }) {
  const t = useT();

  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const many = quizzes.length > 1;

  if (quizzes.length === 0) return null;

  function onScroll() {
    const el = track.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  }

  function goTo(i: number) {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="space-y-2">
      <div
        ref={track}
        onScroll={many ? onScroll : undefined}
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain"
      >
        {quizzes.map((quiz, i) => (
          <div
            key={quiz.id}
            aria-hidden={many && i !== active}
            className="w-full shrink-0 snap-center snap-always"
          >
            <div className="rounded-card border-blue-rule bg-blue-tint flex items-center gap-2.5 border p-3">
              <span className="border-blue-rule text-blue flex size-9 shrink-0 items-center justify-center rounded-lg border bg-white">
                <IconClipboardText className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                {/* With several quizzes, the course code replaces "Quiz open" so the line stays one line */}
                <p className="text-caption text-blue truncate font-bold">
                  {many ? quiz.courseCode : t("Quiz open")} ·{" "}
                  {t.date(formatMinutes(quiz.minutesLeft))} {t("left")}
                </p>
                <p className="text-meta truncate font-bold">{quiz.title}</p>
              </div>
              <Link
                href={`/quizzes/${quiz.id}`}
                tabIndex={many && i !== active ? -1 : undefined}
                className="bg-blue text-caption shrink-0 rounded-full px-4 py-2 font-bold text-white"
              >
                {quiz.started ? t("Continue") : t("Start")}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {many && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label={t("Previous quiz")}
            className="bg-soft text-ink flex size-8 items-center justify-center rounded-full disabled:opacity-40"
          >
            <IconChevronLeft className="size-4" />
          </button>
          <div className="flex gap-1.5">
            {quizzes.map((quiz, i) => (
              <button
                key={quiz.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={t("Quiz {v0} of {length}", {
                  v0: i + 1,
                  length: quizzes.length,
                })}
                aria-current={i === active}
                className={`h-1.5 rounded-full transition-all ${
                  i === active ? "bg-blue w-5" : "bg-rule w-1.5"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            disabled={active === quizzes.length - 1}
            aria-label={t("Next quiz")}
            className="bg-soft text-ink flex size-8 items-center justify-center rounded-full disabled:opacity-40"
          >
            <IconChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
