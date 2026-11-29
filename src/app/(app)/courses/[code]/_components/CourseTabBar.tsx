"use client"; // needs useSelectedLayoutSegment to highlight the current tab

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

import { COURSE_TABS } from "~/shared/course-tabs";

export function CourseTabBar({ code }: { code: string }) {
  const current = useSelectedLayoutSegment(); // e.g. "materials"

  return (
    <nav className="-mx-4 flex gap-5 overflow-x-auto border-b border-rule px-4 [scrollbar-width:none]">
      {COURSE_TABS.map((tab) => {
        const active = current === tab.segment;
        return (
          <Link
            key={tab.segment}
            href={`/courses/${code}/${tab.segment}`}
            // scroll the active tab into view, e.g. "Marks" on a narrow phone
            ref={active ? (el) => el?.scrollIntoView({ inline: "center", block: "nearest" }) : undefined}
            className={`border-b-2 py-3 text-meta whitespace-nowrap ${
              active ? "border-blue font-bold text-ink" : "border-transparent text-muted"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
