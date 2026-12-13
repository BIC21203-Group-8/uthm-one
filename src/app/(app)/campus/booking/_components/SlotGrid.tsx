"use client"; // picking a slot happens in the browser; only Book goes to the server

import { IconAlertTriangle } from "@tabler/icons-react";
import { useActionState, useState } from "react";

import { Appear } from "~/shared/ui";
import { useFormStatus } from "react-dom";

import type { CourtWeek, SlotCell } from "~/shared/data";

import { bookCourtAction } from "../actions";

import { useT } from "~/shared/i18n/client";
import { facilityLabel } from "~/shared/i18n/translate";
type Picked = { day: number; row: number };

const cellBase =
  "text-caption flex h-6.5 items-center justify-center rounded-[6px] font-bold";

function cellClass(cell: SlotCell, picked: boolean): string {
  if (picked) return "bg-blue text-white";
  switch (cell.kind) {
    case "closed":
      return "border-rule border bg-white";
    case "cocurricular":
      return "bg-blue-soft";
    case "booked":
      return "bg-soft";
    case "free":
      // Plenty left is green, the last one or two amber (style guide: amber = soon / running out)
      return cell.free * 2 > cell.total
        ? "bg-green-soft text-green"
        : "bg-amber-soft text-amber";
  }
}

const LEGEND = [
  { label: "Courts free", swatch: "bg-green-soft" },
  { label: "Booked", swatch: "bg-soft" },
  { label: "Under 2 days", swatch: "border-rule border bg-white" },
  { label: "Co-curricular", swatch: "bg-blue-soft" },
];

function BookButton({ disabled }: { disabled: boolean }) {
  const t = useT();

  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="rounded-button bg-blue text-meta disabled:bg-rule disabled:text-muted h-12 shrink-0 px-8 font-bold text-white transition-[scale,background-color] enabled:active:scale-[.97]"
    >
      {pending ? t("Booking…") : t("Book")}
    </button>
  );
}

// The first sentence is bold: "<b>Wed 5 PM was just booked.</b> 6 PM still has 1 court." (31b)
const lead = (message: string) =>
  /^.*?\.(?=\s|$)/.exec(message)?.[0] ?? message;

export function SlotGrid({ data }: { data: CourtWeek }) {
  const t = useT();

  const [state, formAction] = useActionState(bookCourtAction, {});
  const [picked, setPicked] = useState<Picked | null>(null);
  // The highlighted day: the picked slot's, else the first day that can be booked
  const firstOpen = data.days.findIndex((_, d) =>
    data.rows.some((r) => r.cells[d]?.kind === "free"),
  );
  const [day, setDay] = useState(firstOpen); // -1: nothing open this week, nothing highlighted
  // The "just booked" message belongs to the attempt that caused it; a new pick hides it
  const [shownMessage, setShownMessage] = useState<string | undefined>();
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    setShownMessage(state.message);
    if (state.message) setPicked(null);
  }

  const cell = picked ? data.rows[picked.row]?.cells[picked.day] : undefined;
  const slot =
    cell?.kind === "free" && picked
      ? { ...cell, row: data.rows[picked.row]!, day: data.days[picked.day]! }
      : null;
  const what = data.court ? facilityLabel(data.court, t) : t("any court");

  function pick(d: number, r: number) {
    setPicked({ day: d, row: r });
    setDay(d);
    setShownMessage(undefined);
  }

  return (
    <>
      <div className="mt-3">
        <div className="grid grid-cols-[2rem_repeat(5,1fr)] gap-1.5 pb-1.5">
          <span />
          {data.days.map((d, i) => (
            <button
              key={d.iso}
              type="button"
              onClick={() => setDay(i)}
              aria-label={d.label}
              aria-pressed={i === day}
              className={`rounded-field flex flex-col items-center py-1 ${
                i === day ? "bg-blue text-white" : ""
              }`}
            >
              <span
                className={`text-caption ${i === day ? "text-white/80" : "text-muted"}`}
              >
                {d.weekday}
              </span>
              <span className="text-meta font-extrabold">{d.date}</span>
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          {data.rows.map((row, r) => (
            <div
              key={row.hour}
              className="grid grid-cols-[2rem_repeat(5,1fr)] items-center gap-1.5"
            >
              <span
                aria-hidden
                className="text-muted text-[11px] font-semibold whitespace-nowrap"
              >
                {row.label}
              </span>
              {row.cells.map((c, d) => {
                const isPicked = picked?.day === d && picked.row === r;
                const dayLabel = data.days[d]!.label;
                if (c.kind !== "free") {
                  return (
                    <span
                      key={d}
                      aria-hidden
                      className={`${cellBase} ${cellClass(c, false)}`}
                    />
                  );
                }
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={isPicked}
                    aria-label={`${dayLabel}, ${row.time}, ${c.free === 1 ? t("1 court free") : t("{free} courts free", { free: c.free })}`}
                    onClick={() => pick(d, r)}
                    className={`${cellBase} ${cellClass(c, isPicked)}`}
                  >
                    {c.free}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <ul className="text-muted mt-3 flex flex-wrap justify-between gap-x-3 gap-y-1 text-[11px]">
          {LEGEND.map((l) => (
            <li key={t(l.label)} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-[3px] ${l.swatch}`} />
              {t(l.label)}
            </li>
          ))}
        </ul>
      </div>

      <Appear show={!!shownMessage}>
        {shownMessage && (
          <p
            role="alert"
            className="rounded-card bg-red-soft text-caption text-red mt-3 flex gap-2 p-3"
          >
            <IconAlertTriangle className="size-5 shrink-0" />
            <span>
              <b>{lead(shownMessage)}</b>{" "}
              {shownMessage.slice(lead(shownMessage).length)}
            </span>
          </p>
        )}
      </Appear>

      <div className="min-h-4 flex-1" />
      {/* Pinned to the bottom: the bottom nav is hidden on this screen (31). */}
      <form
        action={formAction}
        className="border-rule sticky bottom-0 -mx-4 flex items-center gap-3 border-t bg-white px-4 pt-3 pb-4"
      >
        <input type="hidden" name="sport" value={data.sport.slug} />
        <input type="hidden" name="court" value={data.court ?? ""} />
        <input type="hidden" name="startsAt" value={slot?.startsAt ?? ""} />
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="text-meta truncate font-extrabold">
            {slot ? `${slot.day.label} · ${slot.row.time}` : t("Pick a time")}
          </p>
          <p className="text-caption text-muted truncate">
            {facilityLabel(data.sport.name, t)} ·{" "}
            {slot
              ? data.court
                ? facilityLabel(data.court, t)
                : slot.free === 1
                  ? t("1 court free")
                  : t("{free} courts free", { free: slot.free })
              : what}
          </p>
        </div>
        <BookButton disabled={!slot} />
      </form>
    </>
  );
}
