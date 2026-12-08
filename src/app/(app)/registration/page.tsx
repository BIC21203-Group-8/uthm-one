// Owner: Jia Hong · Design: screen 17 "Registration"
import { getRegistrationOptions } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import {
  RegistrationPicker,
  type SeatError,
} from "./_components/RegistrationPicker";

import { getT } from "~/shared/i18n/server";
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
  const t = await getT();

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
        .map((section) =>
          t("Sec {number} ({seats} seats left)", {
            number: section.number,
            seats: section.capacity - section.seatsTaken,
          }),
        );
      // Core courses can't be unticked, so only offer removal for the rest.
      const removable = course.category !== "core";
      seatErrors.push({
        courseId,
        lead: t("{name} Sec {number} just filled.", {
          name: course.name,
          number: failed,
        }),
        detail: alternatives.length
          ? `${t("Pick {options}", { options: alternatives.join(` ${t("or")} `) })}${removable ? ` ${t("or remove it")}` : ""}.`
          : removable
            ? t("No other section has seats left. Remove it to continue.")
            : t("No other section has seats left. Ask your faculty office."),
      });
    }
  }

  return (
    <div
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col"
    >
      <PageHeader title={t("Course registration")} backHref="/home" />
      <RegistrationPicker
        {...data}
        selectedCourseIds={selectedCourseIds}
        seatErrors={seatErrors}
      />
    </div>
  );
}
