"use client"; // the tapped chip lights up straight away, before the list has reloaded

import { m } from "motion/react";
import Link from "next/link";
import { useId } from "react";

import { usePendingHref } from "~/shared/layout/usePendingHref";

import { useT } from "~/shared/i18n/client";
type Chip = {
  value: string;
  label: string;
  icon?: React.ReactNode;
  href: string;
};

// "All · Individual · Group · Quizzes" under the tabs on screen 20.
export function FilterChips({
  chips,
  value,
}: {
  chips: Chip[];
  value: string;
}) {
  const t = useT();

  const [tapped, setTapped] = usePendingHref();
  const current = tapped ?? value;
  const id = useId();

  return (
    <m.nav
      layoutScroll
      aria-label={t("Filter")}
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4"
    >
      {chips.map((c) => (
        <Link
          key={c.value}
          href={c.href}
          replace
          scroll={false}
          onClick={() => setTapped(c.value)}
          aria-current={current === c.value ? "page" : undefined}
          className={`text-caption relative isolate flex h-9 shrink-0 items-center gap-1 rounded-full border px-3 font-bold transition-[color,scale] duration-150 active:scale-95 ${
            current === c.value
              ? "text-blue border-transparent"
              : "border-rule text-ink bg-white"
          }`}
        >
          {/* the blue highlight slides to the tapped chip */}
          {current === c.value && (
            <m.span
              layoutId={`chip-${id}`}
              className="border-blue-rule bg-blue-soft absolute -inset-px -z-10 rounded-full border"
            />
          )}
          {c.icon}
          {c.label}
        </Link>
      ))}
    </m.nav>
  );
}
