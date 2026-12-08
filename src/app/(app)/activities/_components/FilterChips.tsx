"use client"; // the tapped chip lights up straight away, before the list has reloaded

import Link from "next/link";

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

  return (
    <nav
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
          className={`text-caption flex h-9 shrink-0 items-center gap-1 rounded-full border px-3 font-bold ${
            current === c.value
              ? "border-blue-rule bg-blue-soft text-blue"
              : "border-rule text-ink bg-white"
          }`}
        >
          {c.icon}
          {c.label}
        </Link>
      ))}
    </nav>
  );
}
