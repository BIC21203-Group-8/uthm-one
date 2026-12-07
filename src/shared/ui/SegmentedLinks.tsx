"use client"; // the tapped option looks picked straight away, before the page has reloaded

import Link from "next/link";

import { usePendingHref } from "~/shared/layout/usePendingHref";

type LinkOption = { value: string; label: string; href: string };

// The link mode of <SegmentedControl>. Use that, not this.
export function SegmentedLinks({
  options,
  value,
  className,
  picked,
  notPicked,
}: {
  options: LinkOption[];
  value: string;
  className: string;
  picked: string;
  notPicked: string;
}) {
  const [tapped, setTapped] = usePendingHref();
  const current = tapped ?? value;

  return options.map((o) => (
    <Link
      key={o.value}
      href={o.href}
      replace
      scroll={false}
      onClick={() => setTapped(o.value)}
      aria-current={o.value === current ? "page" : undefined}
      className={`${className} ${o.value === current ? picked : notPicked}`}
    >
      {o.label}
    </Link>
  ));
}
