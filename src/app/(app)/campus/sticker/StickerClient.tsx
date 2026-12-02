"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  type CampusState,
  DEFAULT_CAMPUS_STATE,
  DEFAULT_HONDA_STICKER,
  readCampusState,
  subscribeCampusState,
} from "../campusStore";

interface StickerTimelineItem {
  title: string;
  subtitle?: string;
  dateLabel: string;
  completed: boolean;
}

interface StickerRecord {
  id: string;
  sessionLabel: string;
  plateNumber: string;
  statusLabel: string;
  validUntil: string;
  model: string;
  colour: string;
  owner: string;
  roadTaxExpiry: string;
  timeline: StickerTimelineItem[];
}

const READY_TIMELINE: StickerTimelineItem[] = [
  {
    title: "Application sent",
    dateLabel: "2 Sep",
    completed: true,
  },
  {
    title: "Documents verified",
    subtitle: "Licence, road tax and grant checked",
    dateLabel: "4 Sep",
    completed: true,
  },
  {
    title: "Ready for collection",
    subtitle: "Security office, 8:00 AM to 5:00 PM. Bring your student ID.",
    dateLabel: "5 Sep",
    completed: true,
  },
];

const DEFAULT_STICKER: StickerRecord = {
  id: DEFAULT_HONDA_STICKER.id,
  sessionLabel: DEFAULT_HONDA_STICKER.sessionLabel,
  plateNumber: DEFAULT_HONDA_STICKER.plate,
  statusLabel: "Ready to collect",
  validUntil: DEFAULT_HONDA_STICKER.validUntil,
  model: DEFAULT_HONDA_STICKER.model,
  colour: DEFAULT_HONDA_STICKER.colour,
  owner: DEFAULT_HONDA_STICKER.owner,
  roadTaxExpiry: DEFAULT_HONDA_STICKER.roadTaxExpiry,
  timeline: READY_TIMELINE,
};

function normalizeSticker(raw: unknown): StickerRecord {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_STICKER;
  }

  const candidate = raw as Record<string, unknown>;
  const resolvedPlate =
    typeof candidate.plateNumber === "string" && candidate.plateNumber.trim()
      ? candidate.plateNumber
      : typeof candidate.plate === "string" && candidate.plate.trim()
        ? candidate.plate
        : DEFAULT_STICKER.plateNumber;

  const isHonda = resolvedPlate.replace(/\s+/g, "").toUpperCase() === "JTX4821";

  const resolvedStatus =
    typeof candidate.statusLabel === "string" && candidate.statusLabel.trim()
      ? candidate.statusLabel
      : isHonda
        ? "Ready to collect"
        : "Under review";

  const isReadyToCollect = resolvedStatus.toLowerCase().includes("ready");

  const rawTimeline =
    Array.isArray(candidate.timeline) && candidate.timeline.length > 0
      ? candidate.timeline
      : isReadyToCollect
        ? READY_TIMELINE
        : DEFAULT_STICKER.timeline;

  const normalizedTimeline: StickerTimelineItem[] = rawTimeline.map(
    (step, index) => {
      const item =
        step && typeof step === "object"
          ? (step as Record<string, unknown>)
          : {};
      const fallback = READY_TIMELINE[index];
      const isApplicationSentStep =
        index === 0 ||
        (typeof item.title === "string" &&
          item.title.toLowerCase().includes("application sent"));

      const rawDate =
        typeof item.dateLabel === "string" && item.dateLabel.trim()
          ? item.dateLabel
          : typeof item.date === "string" && item.date.trim()
            ? item.date
            : undefined;

      const resolvedDate = isReadyToCollect
        ? rawDate && rawDate !== "Pending" && rawDate !== "—"
          ? rawDate
          : fallback?.dateLabel ?? "Completed"
        : rawDate ?? (isApplicationSentStep ? "Today" : fallback?.dateLabel ?? "Pending");

      const rawCompleted =
        typeof item.completed === "boolean"
          ? item.completed
          : typeof item.done === "boolean"
            ? item.done
            : Boolean(fallback?.completed);

      return {
        title:
          typeof item.title === "string" && item.title.trim()
            ? item.title
            : fallback?.title ?? `Step ${index + 1}`,
        subtitle:
          typeof item.subtitle === "string"
            ? item.subtitle
            : fallback?.subtitle,
        dateLabel: resolvedDate,
        completed: isReadyToCollect
          ? true
          : isApplicationSentStep
            ? true
            : rawCompleted,
      };
    }
  );

  return {
    id:
      typeof candidate.id === "string" && candidate.id.trim()
        ? candidate.id
        : DEFAULT_STICKER.id,
    sessionLabel:
      typeof candidate.sessionLabel === "string" && candidate.sessionLabel.trim()
        ? candidate.sessionLabel
        : typeof candidate.session === "string" && candidate.session.trim()
          ? candidate.session
          : DEFAULT_STICKER.sessionLabel,
    plateNumber: resolvedPlate,
    statusLabel: resolvedStatus,
    validUntil:
      typeof candidate.validUntil === "string" && candidate.validUntil.trim()
        ? candidate.validUntil
        : DEFAULT_STICKER.validUntil,
    model:
      typeof candidate.model === "string" && candidate.model.trim()
        ? candidate.model
        : DEFAULT_STICKER.model,
    colour:
      typeof candidate.colour === "string" && candidate.colour.trim()
        ? candidate.colour
        : DEFAULT_STICKER.colour,
    owner:
      typeof candidate.owner === "string" && candidate.owner.trim()
        ? candidate.owner
        : DEFAULT_STICKER.owner,
    roadTaxExpiry:
      typeof candidate.roadTaxExpiry === "string" &&
      candidate.roadTaxExpiry.trim()
        ? candidate.roadTaxExpiry
        : DEFAULT_STICKER.roadTaxExpiry,
    timeline:
      normalizedTimeline.length > 0
        ? normalizedTimeline
        : isReadyToCollect
          ? READY_TIMELINE
          : DEFAULT_STICKER.timeline,
  };
}

function getDetailBadgeClass(statusLabel: string) {
  if (statusLabel.toLowerCase().includes("ready")) {
    return "bg-[#E6F4EC] text-[#166534]";
  }
  return "bg-[#FEF3C7] text-[#B45309]";
}

function CheckBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
        active
          ? "bg-[#123886] text-white"
          : "border border-[#CFD6E4] bg-white text-[#8E96A6]"
      }`}
    >
      {active ? "✓" : "•"}
    </span>
  );
}

export function StickerClient() {
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("id");
  const [state, setState] = useState<CampusState>(DEFAULT_CAMPUS_STATE);

  useEffect(() => {
    setState(readCampusState());
    return subscribeCampusState((next) => setState(next));
  }, []);

  const storedStickers =
    Array.isArray(state.stickers) && state.stickers.length > 0
      ? state.stickers
      : [state.sticker ?? DEFAULT_HONDA_STICKER];

  const matched = selectedId
    ? storedStickers.find((s) => s.id === selectedId)
    : undefined;

  const activeSticker = normalizeSticker(
    matched ?? storedStickers[0] ?? DEFAULT_STICKER
  );
  const timelineSteps =
    Array.isArray(activeSticker.timeline) && activeSticker.timeline.length > 0
      ? activeSticker.timeline
      : DEFAULT_STICKER.timeline;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[430px] space-y-4 bg-white px-4 pt-4 pb-28 text-[#0F1A2E]">
      <header className="flex items-center gap-3">
        <Link
          href="/campus"
          aria-label="Back to Campus"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F4F8] text-[18px] font-bold text-[#0F1A2E]"
        >
          ←
        </Link>
        <h1 className="text-[20px] font-extrabold tracking-tight text-[#0F1A2E]">
          Vehicle sticker
        </h1>
      </header>

      <section className="rounded-[16px] bg-[#123886] p-4 text-white shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] font-bold tracking-wider text-white/80 uppercase">
            {activeSticker.sessionLabel}
          </p>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getDetailBadgeClass(
              activeSticker.statusLabel
            )}`}
          >
            {activeSticker.statusLabel}
          </span>
        </div>

        <p className="mt-2 text-[22px] font-extrabold tracking-tight">
          {activeSticker.plateNumber}
        </p>
        <p className="mt-0.5 text-[12px] text-white/85">
          {activeSticker.validUntil}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[13px] font-extrabold text-[#0F1A2E]">Vehicle</h2>
        <div className="divide-y divide-[#E5E8EE] overflow-hidden rounded-[14px] border border-[#E5E8EE] bg-white text-[13px]">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-[#5C667A]">Model</span>
            <span className="font-bold text-[#0F1A2E]">
              {activeSticker.model}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-[#5C667A]">Colour</span>
            <span className="font-bold text-[#0F1A2E]">
              {activeSticker.colour}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-[#5C667A]">Owner</span>
            <span className="font-bold text-[#0F1A2E]">
              {activeSticker.owner}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-[#5C667A]">Road tax expiry</span>
            <span className="font-bold text-[#0F1A2E]">
              {activeSticker.roadTaxExpiry}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-[13px] font-extrabold text-[#0F1A2E]">Status</h2>
        <div className="rounded-[14px] border border-[#E5E8EE] bg-white p-4">
          <div className="space-y-4">
            {timelineSteps.map((step, idx) => {
              const isLast = idx === timelineSteps.length - 1;
              return (
                <div
                  key={`${step.title}-${idx}`}
                  className="relative flex items-start gap-3"
                >
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute top-6 left-[9px] h-[calc(100%+4px)] w-[2px] bg-[#123886]/25"
                    />
                  )}

                  <CheckBadge active={step.completed} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[13px] font-bold text-[#0F1A2E]">
                        {step.title}
                      </p>
                      <span className="shrink-0 text-[11px] font-semibold text-[#5C667A]">
                        {step.dateLabel}
                      </span>
                    </div>
                    {step.subtitle && (
                      <p className="mt-0.5 text-[12px] leading-snug text-[#5C667A]">
                        {step.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="pt-1">
        <Link
          href="/campus/sticker/new"
          className="flex w-full items-center justify-center gap-1.5 rounded-[12px] border border-[#E5E8EE] bg-white py-3 text-[14px] font-bold text-[#0F1A2E] transition-colors hover:bg-[#F2F4F8]"
        >
          <span>+</span>
          <span>New application</span>
        </Link>
      </div>
    </div>
  );
}