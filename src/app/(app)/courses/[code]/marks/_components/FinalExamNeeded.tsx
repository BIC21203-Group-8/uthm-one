"use client"; // the grade buttons need useState

import { useState } from "react";

import { useT } from "~/shared/i18n/client";
type Props = {
  outOf: number; // e.g. 60
  options: { grade: string; needed: number }[]; // e.g. [{ grade: "A", needed: 45 }, ...]
};

// "Final exam needed for [A] [A-] [B+]": pick a grade, see the mark you need.
export function FinalExamNeeded({ outOf, options }: Props) {
  const t = useT();

  const [selected, setSelected] = useState(options[0]!.grade);
  const needed = options.find((o) => o.grade === selected)!.needed;
  const position = (n: number) =>
    `${Math.min(100, Math.max(0, (n / outOf) * 100))}%`;

  return (
    <section className="rounded-card border-rule border p-4">
      <div className="flex items-center justify-between">
        <p className="text-caption text-muted">{t("Final exam needed for")}</p>
        <div className="rounded-field bg-soft flex p-0.5">
          {options.map((o) => (
            <button
              key={o.grade}
              type="button"
              onClick={() => setSelected(o.grade)}
              className={`text-caption rounded-[8px] px-3 py-1 font-bold ${
                o.grade === selected ? "bg-blue text-white" : "text-muted"
              }`}
            >
              {o.grade}
            </button>
          ))}
        </div>
      </div>

      <p className="text-page-title mt-2 font-extrabold">
        {needed > outOf
          ? t("Out of reach")
          : needed <= 0
            ? t("Secured")
            : needed}
        {needed > 0 && needed <= outOf && (
          <span className="text-meta text-muted font-medium"> / {outOf}</span>
        )}
      </p>

      {/* Bar from 0 to outOf, with a tick for each grade and a dot on the selected one */}
      <div className="bg-rule relative mt-3 mb-6 h-1.5 rounded-full">
        <div
          className="bg-blue h-full rounded-full"
          style={{ width: position(needed) }}
        />
        {options.map((o) => (
          <span
            key={o.grade}
            className="absolute top-0 h-full"
            style={{ left: position(o.needed) }}
          >
            <span className="text-muted absolute top-3 -translate-x-1/2 text-[11px]">
              {o.grade}
            </span>
          </span>
        ))}
        <span
          className="border-blue absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white"
          style={{ left: position(needed) }}
        />
        <span className="text-muted absolute top-3 left-0 text-[11px]">0</span>
        <span className="text-muted absolute top-3 right-0 text-[11px]">
          {outOf}
        </span>
      </div>
    </section>
  );
}
