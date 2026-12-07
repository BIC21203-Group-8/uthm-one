// Owner: Jia Hong · Design: screen 17 "Registration"
import { getRegistrationOptions } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import {
  RegistrationPicker,
  type SeatError,
} from "./_components/RegistrationPicker";

type SearchParams = {
  error?: string;
  selected?: string;
  // "courseId.sectionNumber,courseId.sectionNumber" for sections that filled.
  full?: string;
};

export default async function RegistrationPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const data = await getRegistrationOptions();
  const validCourseIds = new Set(data.courses.map((course) => course.courseId));
  const selectedCourseIds = params.selected
    ? params.selected.split(",").filter((id) => validCourseIds.has(id))
    : data.selectedCourseIds;

  const seatErrors: SeatError[] = [];
  if (params.error === "seat-taken" && params.full) {
    for (const entry of params.full.split(",")) {
      const [courseId, sectionText] = entry.split(".");
      const failed = Number(sectionText);
      const course = data.courses.find((item) => item.courseId === courseId);
      if (!courseId || !course || !sectionText || !Number.isInteger(failed))
        continue;
      const alternatives = course.sections
        .filter(
          (section) =>
            section.number !== failed &&
            section.capacity - section.seatsTaken > 0,
        )
        .map(
          (section) =>
            `Sec ${section.number} (${section.capacity - section.seatsTaken} seats left)`,
        );
      // Core courses can't be unticked, so only offer removal for the rest.
      const removable = course.category !== "core";
      seatErrors.push({
        courseId,
        lead: `${course.name} Sec ${failed} just filled.`,
        detail: alternatives.length
          ? `Pick ${alternatives.join(" or ")}${removable ? " or remove it" : ""}.`
          : removable
            ? "No other section has seats left. Remove it to continue."
            : "No other section has seats left. Ask your faculty office.",
      });
    }
  }

  return (
    <div
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col"
    >
      <PageHeader title="Course registration" backHref="/home" />
      <RegistrationPicker
        {...data}
        selectedCourseIds={selectedCourseIds}
        seatErrors={seatErrors}
      />
    </div>
  );
}
