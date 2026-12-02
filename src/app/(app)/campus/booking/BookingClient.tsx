"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { addCampusBooking, FEATURED_SPORTS } from "../campusStore";

interface TimeSlotRow {
  hourLabel: string;
  slotText: string;
  baseCells: (number | null)[];
}

const SPORT_OPTIONS = [
  ...FEATURED_SPORTS.map((s) => ({ slug: s.slug, name: s.name })),
  { slug: "squash", name: "Squash" },
  { slug: "table-tennis", name: "Table tennis" },
];

const COURT_OPTIONS = ["Any court", "Court 1", "Court 2", "Court 3", "Court 4"];

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const BASE_ROWS: TimeSlotRow[] = [
  { hourLabel: "8 AM", slotText: "8:00–9:00 AM", baseCells: [2, 4, 4, 4, 3] },
  { hourLabel: "9", slotText: "9:00–10:00 AM", baseCells: [2, 4, 4, 4, 3] },
  { hourLabel: "10", slotText: "10:00–11:00 AM", baseCells: [3, 4, 3, 4, 3] },
  { hourLabel: "11", slotText: "11:00 AM–12:00 PM", baseCells: [3, 4, 4, 4, 2] },
  { hourLabel: "12 PM", slotText: "12:00–1:00 PM", baseCells: [2, 4, 4, 4, 3] },
  { hourLabel: "1", slotText: "1:00–2:00 PM", baseCells: [2, 4, 4, 4, 3] },
  { hourLabel: "2", slotText: "2:00–3:00 PM", baseCells: [3, 4, 4, 4, 2] },
  { hourLabel: "3", slotText: "3:00–4:00 PM", baseCells: [2, 2, 2, 2, 2] },
  { hourLabel: "4", slotText: "4:00–5:00 PM", baseCells: [2, 3, 1, 2, 1] },
  { hourLabel: "5", slotText: "5:00–6:00 PM", baseCells: [1, 1, 3, 2, 1] },
  { hourLabel: "6", slotText: "6:00–7:00 PM", baseCells: [1, 2, 1, 2, null] },
  { hourLabel: "7", slotText: "7:00–8:00 PM", baseCells: [2, 2, 1, 4, null] },
  { hourLabel: "8", slotText: "8:00–9:00 PM", baseCells: [1, 1, null, 2, null] },
  { hourLabel: "9", slotText: "9:00–10:00 PM", baseCells: [1, 1, null, 1, null] },
];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function formatShortDayLabel(date: Date): string {
  return `${WEEKDAY_SHORT[date.getDay()]} ${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`;
}

function getFiveDayStrip(anchorDate: Date): Date[] {
  const day = anchorDate.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = addDays(anchorDate, diffToMonday);
  return [0, 1, 2, 3, 4].map((offset) => addDays(monday, offset));
}

function getAvailabilityForDate(
  date: Date,
  rowIdx: number,
  colIdx: number,
  sport: string,
  courtFilter: string,
  takenKeys: Set<string>
): number | null {
  const iso = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  const slotKey = `${iso}|${sport}|${courtFilter}|${rowIdx}`;
  if (takenKeys.has(slotKey)) {
    return null;
  }

  const base = BASE_ROWS[rowIdx]?.baseCells[colIdx] ?? null;
  if (typeof base !== "number") return null;

  const dayShift = ((date.getDate() + rowIdx + sport.length) % 3) - 1;
  const courtFactor = courtFilter === "Any court" ? 0 : -1;
  const weekendFactor = date.getDay() === 0 || date.getDay() === 6 ? -1 : 0;

  const adjusted = base + dayShift + courtFactor + weekendFactor;
  if (adjusted <= 0) return null;
  return Math.min(4, adjusted);
}

function BookingScreenInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const querySport = searchParams.get("sport")?.toLowerCase() ?? "";

  const matchedSport = useMemo(() => {
    const found = SPORT_OPTIONS.find((s) => s.slug === querySport);
    return found ? found.name : "Volleyball";
  }, [querySport]);

  const initialDate = useMemo(() => new Date(2026, 11, 2), []);

  const [sport, setSport] = useState<string>(matchedSport);
  const [courtFilter, setCourtFilter] = useState<string>("Any court");
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedRowIdx, setSelectedRowIdx] = useState<number>(9);
  const [takenKeys] = useState<Set<string>>(() => new Set());
  const [slotTakenNotice, setSlotTakenNotice] = useState<string | null>(null);

  useEffect(() => {
    setSport(matchedSport);
  }, [matchedSport]);

  const weekStrip = useMemo(() => getFiveDayStrip(selectedDate), [selectedDate]);

  const activeColIdx = useMemo(() => {
    const d = selectedDate.getDay();
    if (d === 0) return 0;
    if (d === 6) return 4;
    return d - 1;
  }, [selectedDate]);

  const weekRangeLabel = useMemo(() => {
    const first = weekStrip[0];
    const last = weekStrip[4];
    if (!first || !last) return "";
    if (first.getMonth() === last.getMonth()) {
      return `${first.getDate()} – ${last.getDate()} ${MONTH_SHORT[last.getMonth()]}`;
    }
    return `${first.getDate()} ${MONTH_SHORT[first.getMonth()]} – ${last.getDate()} ${MONTH_SHORT[last.getMonth()]}`;
  }, [weekStrip]);

  const computedGrid = useMemo(() => {
    return BASE_ROWS.map((row, rIdx) => {
      const cells = weekStrip.map((dayDate, cIdx) =>
        getAvailabilityForDate(
          dayDate,
          rIdx,
          cIdx,
          sport,
          courtFilter,
          takenKeys
        )
      );
      return {
        hourLabel: row.hourLabel,
        slotText: row.slotText,
        cells,
      };
    });
  }, [weekStrip, sport, courtFilter, takenKeys]);

  const currentRow = computedGrid[selectedRowIdx] ?? computedGrid[9];
  const currentCellCount = currentRow?.cells[activeColIdx] ?? null;

  const isValidSelection =
    typeof currentCellCount === "number" && currentCellCount > 0;

  function pickCalendarDate(nextDate: Date) {
    setSelectedDate(startOfDay(nextDate));
    setSlotTakenNotice(null);
  }

  function handleSelectCell(rowIdx: number, colIdx: number) {
    const count = computedGrid[rowIdx]?.cells[colIdx];
    if (typeof count !== "number" || count <= 0) return;
    const clickedDay = weekStrip[colIdx] ?? selectedDate;
    setSelectedDate(startOfDay(clickedDay));
    setSelectedRowIdx(rowIdx);
    setSlotTakenNotice(null);
  }

  function handleBook() {
    if (!isValidSelection || !currentRow) return;
    const chosenCourt =
      courtFilter === "Any court"
        ? sport.toLowerCase() === "volleyball"
          ? "Court B"
          : "Court 1"
        : courtFilter;

    const result = addCampusBooking({
      sport,
      court: chosenCourt,
      schedule: `${formatShortDayLabel(selectedDate)} · ${currentRow.slotText}`,
    });

    if (!result.ok || !result.booking) {
      setSlotTakenNotice(
        result.error ?? "Maximum active bookings reached for this court."
      );
      return;
    }

    router.push(`/campus/bookings/${result.booking.id}`);
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-[430px] bg-white pb-28 text-[#0F1A2E]">
      <header className="flex items-center gap-3 px-4 pt-4 pb-3">
        <Link
          href="/campus"
          aria-label="Back to Campus"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F4F8] text-[18px] font-bold text-[#0F1A2E]"
        >
          ←
        </Link>
        <h1 className="text-[20px] font-extrabold tracking-tight text-[#0F1A2E]">
          Book a court
        </h1>
      </header>

      <div className="grid grid-cols-2 gap-2.5 px-4 pb-3">
        <label className="flex flex-col rounded-[12px] border border-[#E5E8EE] bg-white px-3 py-2">
          <span className="text-[11px] font-medium text-[#5C667A]">Sport</span>
          <select
            value={sport}
            onChange={(e) => {
              setSport(e.target.value);
              setSlotTakenNotice(null);
            }}
            className="mt-0.5 bg-transparent text-[14px] font-extrabold text-[#0F1A2E] focus:outline-none"
          >
            {SPORT_OPTIONS.map((opt) => (
              <option key={opt.slug} value={opt.name}>
                {opt.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col rounded-[12px] border border-[#E5E8EE] bg-white px-3 py-2">
          <span className="text-[11px] font-medium text-[#5C667A]">Court</span>
          <select
            value={courtFilter}
            onChange={(e) => {
              setCourtFilter(e.target.value);
              setSlotTakenNotice(null);
            }}
            className="mt-0.5 bg-transparent text-[14px] font-extrabold text-[#0F1A2E] focus:outline-none"
          >
            {COURT_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between px-4 py-1.5">
        <button
          type="button"
          onClick={() => pickCalendarDate(addDays(selectedDate, -7))}
          aria-label="Previous week"
          className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E5E8EE] text-sm font-bold text-[#0F1A2E] hover:bg-[#F2F4F8]"
        >
          ‹
        </button>

        <div className="text-center">
          <p className="text-[14px] font-extrabold text-[#0F1A2E]">
            {weekRangeLabel}
          </p>
          <p className="text-[11px] text-[#5C667A]">
            {formatShortDayLabel(selectedDate)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => pickCalendarDate(addDays(selectedDate, 7))}
          aria-label="Next week"
          className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E5E8EE] text-sm font-bold text-[#0F1A2E] hover:bg-[#F2F4F8]"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-[44px_repeat(5,1fr)] gap-1 px-4 pb-2 text-center">
        <div />
        {weekStrip.map((date) => {
          const isSelectedDay = isSameDay(date, selectedDate);
          return (
            <button
              key={date.toISOString()}
              type="button"
              onClick={() => pickCalendarDate(date)}
              className={`flex flex-col items-center rounded-[10px] py-1.5 transition-colors ${
                isSelectedDay
                  ? "bg-[#123886] text-white"
                  : "text-[#0F1A2E] hover:bg-[#F2F4F8]"
              }`}
            >
              <span
                className={`text-[10px] font-medium ${
                  isSelectedDay ? "text-white/80" : "text-[#5C667A]"
                }`}
              >
                {WEEKDAY_SHORT[date.getDay()]}
              </span>
              <span className="text-[14px] font-extrabold">{date.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-1 px-4">
        {computedGrid.map((row, rIdx) => (
          <div
            key={`${row.hourLabel}-${rIdx}`}
            className="grid grid-cols-[44px_repeat(5,1fr)] items-center gap-1"
          >
            <span className="text-[11px] font-medium text-[#5C667A]">
              {row.hourLabel}
            </span>

            {row.cells.map((count, dIdx) => {
              const isSelected =
                rIdx === selectedRowIdx &&
                dIdx === activeColIdx &&
                typeof count === "number" &&
                count > 0;

              let cellClass = "bg-[#F2F4F8] text-transparent cursor-default";
              if (isSelected) {
                cellClass = "bg-[#123886] text-white font-extrabold";
              } else if (typeof count === "number" && count >= 3) {
                cellClass =
                  "bg-[#E6F4EC] text-[#1D7444] font-bold hover:ring-1 hover:ring-[#1D7444]/50";
              } else if (typeof count === "number" && count > 0) {
                cellClass =
                  "bg-[#FDF3E2] text-[#9A6700] font-bold hover:ring-1 hover:ring-[#9A6700]/50";
              }

              return (
                <button
                  key={`${rIdx}-${dIdx}`}
                  type="button"
                  disabled={typeof count !== "number" || count <= 0}
                  onClick={() => handleSelectCell(rIdx, dIdx)}
                  className={`flex h-7 items-center justify-center rounded-[6px] text-[12px] transition-all ${cellClass}`}
                >
                  {typeof count === "number" && count > 0 ? count : ""}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-4 text-[11px] text-[#5C667A]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#E6F4EC] ring-1 ring-[#1D7444]/40" />
          Courts free
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#F2F4F8]" />
          Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#FDF3E2] ring-1 ring-[#9A6700]/40" />
          Under 2 days
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#DCE6FA]" />
          Co-curricular
        </span>
      </div>

      {slotTakenNotice && (
        <div className="mx-4 mt-3 flex items-center gap-2 rounded-[12px] border border-[#F3C6CB] bg-[#FDF1F2] px-3.5 py-2.5 text-[12px] text-[#A61B29]">
          <span className="font-bold">⚠</span>
          <span>{slotTakenNotice}</span>
        </div>
      )}

      <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-[16px] border border-[#E5E8EE] bg-white p-3.5 shadow-sm">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-extrabold text-[#0F1A2E]">
            {isValidSelection && currentRow
              ? `${formatShortDayLabel(selectedDate)} · ${currentRow.slotText}`
              : "Pick a time"}
          </p>
          <p className="truncate text-[12px] text-[#5C667A]">
            {isValidSelection && typeof currentCellCount === "number"
              ? `${sport} · ${currentCellCount} courts free`
              : `${sport} · any court`}
          </p>
        </div>

        <button
          type="button"
          disabled={!isValidSelection}
          onClick={handleBook}
          className={`shrink-0 rounded-[12px] px-5 py-2.5 text-[14px] font-bold transition-colors ${
            isValidSelection
              ? "bg-[#123886] text-white hover:opacity-95"
              : "cursor-not-allowed bg-[#E5E8EE] text-[#8E96A6]"
          }`}
        >
          Book
        </button>
      </div>
    </div>
  );
}

export function BookingClient() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[430px] px-4 pt-6 text-[14px] text-[#5C667A]">
          Loading court schedule...
        </div>
      }
    >
      <BookingScreenInner />
    </Suspense>
  );
}