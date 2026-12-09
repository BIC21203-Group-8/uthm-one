"use client"; // timer, answering, flagging, offline saving

// Screens 27 (question), 27b (no connection) and 28 (check your answers).
// The server sends secondsLeft; this counts down and submits at 0.
// Each change is saved straight away. Changes that can't be sent yet are kept in localStorage
// ("Saved on this phone") and sent when the connection is back.

import {
  IconAlertTriangle,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconFlag,
  IconFlagFilled,
  IconStopwatch,
  IconWifiOff,
  IconX,
} from "@tabler/icons-react";
import { AnimatePresence, m, type Variants } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import type { AttemptQuestion, SavedAnswer } from "~/shared/data";
import { formatTime } from "~/shared/dates";
import { Appear, Button, Tag } from "~/shared/ui";

import { saveAnswerAction, submitAttemptAction } from "../actions";

import { useT } from "~/shared/i18n/client";
import type { Translator } from "~/shared/i18n/translate";
// The timer turns red and a warning shows in the last 2 minutes
const LOW_TIME = 120;

// Moving between questions: the old one slips out quickly, the next one comes in from that side
const slide: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 32 }),
  centre: { opacity: 1, x: 0 },
  leave: (direction: number) => ({
    opacity: 0,
    x: direction * -32,
    transition: { duration: 0.1 },
  }),
};

type Entry = { optionId: string | null; flagged: boolean };
type Unsent = Record<string, Entry>; // questionId → the change not on the server yet
type FlushResult = "sent" | "offline" | "closed";

type Props = {
  quizId: string;
  title: string;
  courseName: string;
  courseCode: string;
  questions: AttemptQuestion[];
  initialAnswers: Record<string, SavedAnswer>;
  secondsLeft: number;
};

// localStorage can throw (private mode, storage full), so every use is wrapped.
function readUnsent(key: string): Unsent {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Unsent) : {};
  } catch {
    return {};
  }
}

function writeUnsent(key: string, unsent: Unsent) {
  try {
    if (Object.keys(unsent).length === 0) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(unsent));
  } catch {
    // nothing else we can do: the answer is still in memory and will be retried
  }
}

const sameEntry = (a?: Entry, b?: Entry) =>
  !!a && !!b && a.optionId === b.optionId && a.flagged === b.flagged;

function clock(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

// "Question 12 has no answer yet." / "Questions 3 and 12 have no answer yet."
function missingText(numbers: number[], t: Translator) {
  if (numbers.length === 1)
    return t("Question {number} has no answer yet.", { number: numbers[0] });
  if (numbers.length > 4)
    return t("{count} questions have no answer yet.", {
      count: numbers.length,
    });
  const list = t("{list} and {last}", {
    list: numbers.slice(0, -1).join(", "),
    last: numbers.at(-1),
  });
  return t("Questions {list} have no answer yet.", { list });
}

export function QuizAttempt({
  quizId,
  title,
  courseName,
  courseCode,
  questions,
  initialAnswers,
  secondsLeft,
}: Props) {
  const t = useT();

  const router = useRouter();
  const storageKey = `uthm-one:quiz:${quizId}:unsent`;
  const total = questions.length;

  const [answers, setAnswers] = useState<Record<string, Entry>>(() => {
    const start: Record<string, Entry> = {};
    for (const [id, a] of Object.entries(initialAnswers))
      start[id] = { optionId: a.optionId, flagged: a.flagged };
    return start;
  });
  const [savedAt, setSavedAt] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(initialAnswers).map(([id, a]) => [id, a.savedAt]),
    ),
  );
  const [unsent, setUnsentState] = useState<Unsent>({});
  const unsentRef = useRef<Unsent>({});

  const [index, setIndex] = useState(() => {
    // carry on from the first question without an answer
    const first = questions.findIndex((q) => !initialAnswers[q.id]?.optionId);
    return first === -1 ? 0 : first;
  });
  const [direction, setDirection] = useState(1); // 1 = forwards, -1 = back
  const [view, setView] = useState<"question" | "review">("question");
  const [online, setOnline] = useState(true);
  const [saving, setSaving] = useState(false);
  const [left, setLeft] = useState(secondsLeft);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false); // "Leave quiz?" dialog open

  const flushing = useRef<Promise<FlushResult> | null>(null);
  const submitReason = useRef<"manual" | "timeout" | null>(null);
  const deadline = useRef(0);
  const top = useRef<HTMLDivElement>(null);

  const setUnsent = useCallback(
    (next: Unsent) => {
      unsentRef.current = next;
      setUnsentState(next);
      writeUnsent(storageKey, next);
    },
    [storageKey],
  );

  // Send every unsent change, one at a time. Only one flush runs at once; later calls wait for it.
  const flush = useCallback((): Promise<FlushResult> => {
    if (flushing.current) return flushing.current;

    const run = (async (): Promise<FlushResult> => {
      setSaving(true);
      try {
        for (;;) {
          const next = Object.entries(unsentRef.current)[0];
          if (!next) return "sent";
          const [questionId, entry] = next;

          let result: Awaited<ReturnType<typeof saveAnswerAction>>;
          try {
            result = await saveAnswerAction({ quizId, questionId, ...entry });
          } catch {
            return "offline"; // keep it in localStorage and try again later
          }

          if (!result.ok && result.error === "closed") {
            // Time is up on the server: it has submitted the attempt. Show the result.
            setUnsent({});
            router.refresh();
            return "closed";
          }

          // Drop it from the queue, unless it was changed again while this was sending.
          if (sameEntry(unsentRef.current[questionId], entry)) {
            const rest = { ...unsentRef.current };
            delete rest[questionId];
            setUnsent(rest);
          }
          if (result.ok) {
            const time = result.savedAt;
            setSavedAt((s) => ({ ...s, [questionId]: time }));
          }
        }
      } finally {
        flushing.current = null;
        setSaving(false);
      }
    })();

    flushing.current = run;
    return run;
  }, [quizId, router, setUnsent]);

  const submit = useCallback(
    async (reason: "manual" | "timeout") => {
      submitReason.current = reason;
      setSubmitting(true);
      setSubmitError(null);

      const flushed = await flush();
      if (flushed === "closed") return;
      if (flushed === "offline") {
        setSubmitError(
          t("No connection. Your quiz will be sent when you're back online."),
        );
        return; // retried by the "online" listener
      }

      try {
        await submitAttemptAction({ quizId, reason });
        setUnsent({});
        router.refresh(); // the page now shows "Quiz submitted" or "Time's up"
      } catch {
        setSubmitError(
          t("No connection. Your quiz will be sent when you're back online."),
        );
      }
    },
    [flush, quizId, router, setUnsent, t],
  );

  const retry = useCallback(() => {
    if (submitReason.current) void submit(submitReason.current);
    else void flush();
  }, [flush, submit]);

  // On load: pick up changes left on this phone last time, and watch the connection.
  useEffect(() => {
    const ids = new Set(questions.map((q) => q.id));
    const stored = Object.fromEntries(
      Object.entries(readUnsent(storageKey)).filter(([id]) => ids.has(id)),
    );
    if (Object.keys(stored).length > 0) {
      setAnswers((a) => ({ ...a, ...stored }));
      setUnsent(stored);
      void flush();
    }

    setOnline(navigator.onLine);
    const goOnline = () => {
      setOnline(true);
      retry();
    };
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [questions, storageKey, setUnsent, flush, retry]);

  // navigator.onLine isn't always right, so keep retrying every few seconds while something is unsent.
  const hasUnsent = Object.keys(unsent).length > 0;
  useEffect(() => {
    if (!hasUnsent && !submitError) return;
    const timer = setInterval(retry, 5000);
    return () => clearInterval(timer);
  }, [hasUnsent, submitError, retry]);

  // Timer. Re-anchored whenever the server sends a fresh secondsLeft (e.g. after a reload).
  useEffect(() => {
    deadline.current = Date.now() + secondsLeft * 1000;
    setLeft(secondsLeft);
    const timer = setInterval(() => {
      setLeft(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
    }, 500);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  useEffect(() => {
    if (left === 0 && submitReason.current !== "timeout")
      void submit("timeout");
  }, [left, submit]);

  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
  }, [index, view]);

  const question = questions[index]!;
  const current = answers[question.id] ?? { optionId: null, flagged: false };

  function change(entry: Entry) {
    setAnswers((a) => ({ ...a, [question.id]: entry }));
    setUnsent({ ...unsentRef.current, [question.id]: entry });
    void flush();
  }

  const goTo = (i: number) => {
    setDirection(i < index ? -1 : 1);
    setIndex(i);
    setView("question");
  };

  const answeredCount = questions.filter((q) => answers[q.id]?.optionId).length;
  const flaggedCount = questions.filter((q) => answers[q.id]?.flagged).length;
  const missing = questions
    .filter((q) => !answers[q.id]?.optionId)
    .map((q) => q.order);
  const timeUp = left === 0;

  const timer = (
    <span
      className={`text-meta flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-bold tabular-nums ${
        left <= LOW_TIME ? "bg-red-soft text-red" : "bg-amber-soft text-amber"
      }`}
      role="timer"
      aria-label={t("{v0} left", { v0: clock(left) })}
    >
      <IconStopwatch className="size-4.5" />
      {clock(left)}
    </span>
  );

  const offlineBanner = (
    <Appear show={!online}>
      <div className="rounded-card bg-amber-soft text-caption text-amber flex gap-2 p-3">
        <IconWifiOff className="size-5 shrink-0" />
        <p>
          <b>{t("No connection.")}</b>{" "}
          {t(
            "Keep going. Answers are saved on this phone and send when you're back.",
          )}
        </p>
      </div>
    </Appear>
  );

  const errorBox = (
    <Appear show={!!submitError}>
      <div className="rounded-card bg-amber-soft text-meta text-amber flex gap-2 p-3">
        <IconAlertTriangle className="size-5 shrink-0" />
        <p>{submitError}</p>
      </div>
    </Appear>
  );

  // ── Time's up, waiting for the server ──
  if (timeUp) {
    return (
      <div ref={top} data-hide-nav className="space-y-4 pt-16 text-center">
        <span className="pop-in bg-amber-soft text-amber mx-auto flex size-20 items-center justify-center rounded-full">
          <IconStopwatch className="size-10" />
        </span>
        <h1 className="text-page-title font-extrabold">{t("Time's up")}</h1>
        <p className="text-meta text-muted">
          {submitError ?? t("Sending your answers…")}
        </p>
      </div>
    );
  }

  // ── 28: Check your answers ──
  if (view === "review") {
    return (
      <div
        ref={top}
        data-hide-nav
        className="flex min-h-[calc(100dvh-var(--page-top))] flex-col gap-4"
      >
        <header className="sticky top-0 z-20 -mt-3 flex items-center gap-3 bg-white pt-3 pb-2">
          <button
            type="button"
            onClick={() => setView("question")}
            aria-label={t("Back to the questions")}
            className="bg-soft flex size-10 shrink-0 items-center justify-center rounded-full"
          >
            <IconChevronLeft className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-body truncate font-extrabold">
              {t("Check your answers")}
            </h1>
            <p className="text-caption text-muted truncate">{title}</p>
          </div>
          {timer}
        </header>

        {offlineBanner}

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: t("Answered"), value: answeredCount, colour: "text-ink" },
            { label: t("Flagged"), value: flaggedCount, colour: "text-amber" },
            {
              label: t("Not answered"),
              value: missing.length,
              colour: "text-red",
            },
          ].map((s) => (
            <div key={s.label} className="rounded-card border-rule border p-3">
              <p className={`text-heading font-extrabold ${s.colour}`}>
                {s.value}
              </p>
              <p className="text-caption text-muted">{s.label}</p>
            </div>
          ))}
        </div>

        <section className="space-y-3">
          <h2 className="text-meta font-extrabold">
            {t("Questions")}{" "}
            <span className="text-caption text-muted font-medium">
              {t("tap one to go back")}
            </span>
          </h2>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, i) => {
              const a = answers[q.id];
              const style = a?.flagged
                ? "bg-amber-soft text-amber"
                : a?.optionId
                  ? "bg-blue-soft text-blue"
                  : "border-2 border-dashed border-red/50 bg-white text-red";
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${t("Question {order}", { order: q.order })}${a?.flagged ? ", " + t("flagged") : ""}${a?.optionId ? "" : ", " + t("not answered")}`}
                  className={`rounded-field text-meta relative flex h-12 items-center justify-center font-bold ${style}`}
                >
                  {q.order}
                  {a?.flagged && (
                    <IconFlag className="absolute top-1 right-1 size-3.5" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="text-caption text-muted flex flex-wrap gap-4">
            <span className="flex items-center gap-1.5">
              <span className="rounded-tag bg-blue-soft size-3" />{" "}
              {t("Answered")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="rounded-tag bg-amber-soft size-3" />{" "}
              {t("Flagged")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="rounded-tag border-red/50 size-3 border border-dashed" />{" "}
              {t("Not answered")}
            </span>
          </div>
        </section>

        <Appear show={missing.length > 0}>
          <div className="rounded-card bg-amber-soft text-meta text-amber flex gap-2 p-3">
            <IconAlertTriangle className="size-5 shrink-0" />
            <p>{missing.length > 0 && missingText(missing, t)}</p>
          </div>
        </Appear>

        {errorBox}

        {/* Pinned to the bottom: the bottom nav is hidden during a quiz (screen 28). */}
        <div className="border-rule sticky bottom-0 mt-auto flex gap-3 border-t bg-white pt-4 pb-4">
          {missing.length > 0 && (
            <Button variant="secondary" onClick={() => goTo(missing[0]! - 1)}>
              {t("Go to question")} {missing[0]}
            </Button>
          )}
          <Button
            disabled={submitting && !submitError}
            onClick={() => void submit("manual")}
          >
            {submitting && !submitError ? t("Submitting…") : t("Submit quiz")}
          </Button>
        </div>
      </div>
    );
  }

  // ── 27 / 27b: one question ──
  const isLast = index === total - 1;
  const isUnsent = !!unsent[question.id];
  const savedTime = savedAt[question.id];

  return (
    <div
      ref={top}
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col gap-4"
    >
      <header className="sticky top-0 z-20 -mt-3 space-y-3 bg-white pt-3 pb-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setLeaving(true)}
            aria-label={t("Close quiz")}
            className="bg-soft flex size-10 shrink-0 items-center justify-center rounded-full"
          >
            <IconX className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-meta truncate font-extrabold">{title}</p>
            <p className="text-caption text-muted truncate">{courseName}</p>
          </div>
          {timer}
        </div>

        <div className="flex gap-1" aria-hidden>
          {questions.map((q, i) => {
            const a = answers[q.id];
            const colour =
              i === index
                ? "bg-blue/45"
                : a?.flagged
                  ? "bg-amber/60"
                  : a?.optionId
                    ? "bg-blue"
                    : "bg-rule";
            return (
              <span
                key={q.id}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${colour}`}
              />
            );
          })}
        </div>
      </header>

      {offlineBanner}

      <Appear show={left <= LOW_TIME}>
        <div
          role="alert"
          className="rounded-card bg-red-soft text-caption text-red flex gap-2 p-3"
        >
          <IconStopwatch className="size-5 shrink-0" />
          <p>
            <b>{t("Less than 2 minutes left.")}</b>{" "}
            {t(
              "Your answers are submitted automatically when the time runs out.",
            )}
          </p>
        </div>
      </Appear>

      <AnimatePresence>
        {leaving && (
          <m.div
            key="leave"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="bg-ink/40 fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
            onClick={() => setLeaving(false)}
          >
            <m.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="leave-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 40, scale: 0.97 }}
              className="rounded-card w-full max-w-sm space-y-4 bg-white p-5"
            >
              <div className="space-y-1">
                <h2 id="leave-title" className="text-card-title font-extrabold">
                  {t("Leave the quiz?")}
                </h2>
                <p className="text-meta text-muted">
                  {t(
                    "The timer keeps running while you're away. Your answers are saved, so you can come back and continue.",
                  )}
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setLeaving(false)}>
                  {t("Stay")}
                </Button>
                <Button
                  onClick={() => router.push(`/courses/${courseCode}/quizzes`)}
                >
                  {t("Leave")}
                </Button>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>

      {/* The question slides in from the side you're heading to */}
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <m.div
          key={question.id}
          custom={direction}
          variants={slide}
          initial="enter"
          animate="centre"
          exit="leave"
          className="flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-meta">
              <span className="text-blue font-extrabold">
                {t("Question")} {question.order}
              </span>{" "}
              <span className="text-muted">
                {t("of")} {total}
              </span>
            </p>
            <Tag colour="grey">{t("Single answer")}</Tag>
          </div>

          <h1 className="text-card-title font-extrabold">{question.text}</h1>

          {question.code && (
            <pre className="rounded-card bg-ink text-caption overflow-x-auto p-4 font-mono text-white">
              <code>{question.code}</code>
            </pre>
          )}

          <div
            role="radiogroup"
            aria-label={t("Answers")}
            className="space-y-2.5"
          >
            {question.options.map((option) => {
              const selected = current.optionId === option.id;
              const mono = question.code !== null || !/\s/.test(option.text);
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => change({ ...current, optionId: option.id })}
                  className={`rounded-card flex w-full items-center gap-3 border p-3 text-left transition-[background-color,border-color,box-shadow,scale] duration-150 active:scale-[.98] ${
                    selected
                      ? "border-blue bg-blue-tint ring-blue ring-1"
                      : "border-rule bg-white"
                  }`}
                >
                  <span
                    className={`rounded-field text-meta flex size-8 shrink-0 items-center justify-center font-bold transition-colors duration-150 ${
                      selected ? "bg-blue text-white" : "bg-soft text-muted"
                    }`}
                  >
                    {option.label}
                  </span>
                  <span className={`text-meta ${mono ? "font-mono" : ""}`}>
                    {option.text}
                  </span>
                </button>
              );
            })}
          </div>
        </m.div>
      </AnimatePresence>

      <p className="text-caption min-h-5 font-semibold" aria-live="polite">
        {isUnsent ? (
          online && saving ? (
            <span className="text-muted">{t("Saving…")}</span>
          ) : (
            <span className="text-amber flex items-center gap-1.5">
              <IconCheck className="size-4" /> {t("Saved on this phone")}
            </span>
          )
        ) : current.optionId && savedTime ? (
          <span className="text-green flex items-center gap-1.5">
            <IconCheck className="size-4" /> {t("Answer saved ·")}{" "}
            {t.date(formatTime(new Date(savedTime)))}
          </span>
        ) : null}
      </p>

      {/* Pinned to the bottom: the bottom nav is hidden during a quiz (screen 27). */}
      <div className="border-rule sticky bottom-0 mt-auto flex items-center gap-2 border-t bg-white pt-4 pb-4">
        <button
          type="button"
          onClick={() => change({ ...current, flagged: !current.flagged })}
          aria-pressed={current.flagged}
          className={`text-meta flex items-center gap-1.5 py-2 pr-1 font-semibold ${
            current.flagged ? "text-amber" : "text-muted"
          }`}
        >
          {current.flagged ? (
            <IconFlagFilled className="size-5" />
          ) : (
            <IconFlag className="size-5" />
          )}
          {current.flagged ? t("Flagged") : t("Flag")}
        </button>
        <span className="bg-soft rounded-field text-meta px-3 py-1.5 font-bold tabular-nums">
          {question.order} / {total}
        </span>
        <div className="flex-1" />
        <div className="w-14 shrink-0">
          <Button
            variant="secondary"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            <IconChevronLeft className="size-5" />
            <span className="sr-only">{t("Back")}</span>
          </Button>
        </div>
        <div className="w-28 shrink-0">
          <Button
            onClick={() => (isLast ? setView("review") : goTo(index + 1))}
          >
            {isLast ? t("Review") : t("Next")}
            <IconChevronRight className="size-5" />
          </Button>
        </div>
      </div>

      {errorBox}
    </div>
  );
}
