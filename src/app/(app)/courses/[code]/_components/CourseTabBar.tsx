"use client"; // needs useSelectedLayoutSegment to highlight the current tab

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

import { COURSE_TABS } from "~/shared/course-tabs";
import { usePendingHref } from "~/shared/layout/usePendingHref";

export function CourseTabBar({ code }: { code: string }) {
  const segment = useSelectedLayoutSegment(); // e.g. "materials"
  const [tapped, setTapped] = usePendingHref(); // lights up the tapped tab before its page loads
  const current = tapped ?? segment;

  return (
    <nav className="border-rule -mx-4 flex [scrollbar-width:none] gap-5 overflow-x-auto border-b px-4">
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
            className={`text-meta border-b-2 py-3 whitespace-nowrap ${
              active
                ? "border-blue text-ink font-bold"
                : "text-muted border-transparent"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
