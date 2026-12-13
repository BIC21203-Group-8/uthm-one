"use client"; // the tapped option looks picked straight away, before the page has reloaded

import { m } from "motion/react";
import Link from "next/link";
import { useId } from "react";

import { usePendingHref } from "~/shared/layout/usePendingHref";

type LinkOption = { value: string; label: string; href: string };

// The link mode of <SegmentedControl>. Use that, not this.
export function SegmentedLinks({
  options,
  value,
  className,
}: {
  options: LinkOption[];
  value: string;
  className: string;
}) {
  const [tapped, setTapped] = usePendingHref();
  const current = tapped ?? value;
  const id = useId();

  return options.map((o) => (
    <Link
      key={o.value}
      href={o.href}
      replace
      scroll={false}
      onClick={() => setTapped(o.value)}
      aria-current={o.value === current ? "page" : undefined}
      className={`${className} ${o.value === current ? "text-ink" : "text-muted"}`}
    >
      {o.value === current && <SegmentPill id={id} />}
      {o.label}
    </Link>
  ));
}

// The white box behind the picked option. It slides across when another one is picked.
// One id per control, so two controls on the same page don't swap pills.
export function SegmentPill({ id }: { id: string }) {
  return (
    <m.span
      layoutId={`segment-${id}`}
      className="absolute inset-0 -z-10 rounded-[8px] bg-white shadow-sm"
    />
  );
}
