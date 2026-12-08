"use client"; // needs useSelectedLayoutSegment to highlight the current tab

import { m } from "motion/react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

import { COURSE_TABS } from "~/shared/course-tabs";
import { useT } from "~/shared/i18n/client";
import { usePendingHref } from "~/shared/layout/usePendingHref";

export function CourseTabBar({
  code,
  newPosts = 0,
}: {
  code: string;
  newPosts?: number;
}) {
  const t = useT();
  const segment = useSelectedLayoutSegment(); // e.g. "materials"
  const [tapped, setTapped] = usePendingHref(); // lights up the tapped tab before its page loads
  const current = tapped ?? segment;

  return (
    // layoutScroll: the bar scrolls sideways, and the sliding underline has to allow for that
    <m.nav
      layoutScroll
      className="border-rule -mx-4 flex [scrollbar-width:none] gap-5 overflow-x-auto border-b px-4 lg:mx-0 lg:px-0"
    >
      {COURSE_TABS.map((tab) => {
        const active = current === tab.segment;
        return (
          <Link
            key={tab.segment}
            href={`/courses/${code}/${tab.segment}`}
            onClick={() => setTapped(tab.segment)}
            // scroll the active tab into view, e.g. "Marks" on a narrow phone
            ref={
              active
                ? (el) =>
                    el?.scrollIntoView({ inline: "center", block: "nearest" })
                : undefined
            }
            className={`text-meta relative border-b-2 border-transparent py-3 whitespace-nowrap transition-colors ${
              active ? "text-ink font-bold" : "text-muted"
            }`}
          >
            {active && (
              <m.span
                layoutId="course-tab"
                className="bg-blue absolute inset-x-0 -bottom-0.5 h-0.5"
              />
            )}
            {t(tab.label)}
            {tab.segment === "posts" && newPosts > 0 && (
              <span className="bg-blue text-caption ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 font-bold text-white">
                {newPosts}
              </span>
            )}
          </Link>
        );
      })}
    </m.nav>
  );
}
