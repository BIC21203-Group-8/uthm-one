"use client"; // needs useSelectedLayoutSegment to highlight the current tab

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

import { COURSE_TABS } from "~/shared/course-tabs";

export function CourseTabBar({ code }: { code: string }) {
  const current = useSelectedLayoutSegment(); // e.g. "materials"

  return (
    <nav className="border-rule -mx-4 flex [scrollbar-width:none] gap-5 overflow-x-auto border-b px-4">
      {COURSE_TABS.map((tab) => {
        const active = current === tab.segment;
        return (
          <Link
            key={tab.segment}
            href={`/courses/${code}/${tab.segment}`}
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
