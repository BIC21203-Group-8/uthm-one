// Owner: Jia Hong · Design: screen 17 "Registration"
import { getRegistrationOptions } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { RegistrationPicker } from "./_components/RegistrationPicker";

export default async function RegistrationPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    selected?: string;
    courseId?: string;
    sectionNumber?: string;
  }>;
}) {
  const params = await searchParams;
  const data = await getRegistrationOptions();
  const validCourseIds = new Set(data.courses.map((course) => course.courseId));
  const selectedCourseIds = params.selected
    ? params.selected.split(",").filter((id) => validCourseIds.has(id))
    : data.selectedCourseIds;
  const conflictCourse = data.courses.find(
    (course) => course.courseId === params.courseId,
  );
  const failedSection = Number(params.sectionNumber);
  const alternatives = conflictCourse?.sections.filter(
    (section) =>
      section.number !== failedSection &&
      section.capacity - section.seatsTaken > 0,
  );
  const seatError =
    params.error === "seat-taken" &&
    conflictCourse &&
    Number.isFinite(failedSection)
      ? `${conflictCourse.name} Sec ${failedSection} just filled. ${
          alternatives?.length
            ? `Pick ${alternatives
                .map(
                  (section) =>
                    `Sec ${section.number} (${section.capacity - section.seatsTaken} seats left)`,
                )
                .join(" or ")} or remove it.`
            : "No other section has seats left; remove it."
        }`
      : undefined;
  return (
    <div data-hide-nav className="flex min-h-[calc(100dvh-0.75rem)] flex-col">
      <PageHeader title="Course registration" backHref="/home" />
      <RegistrationPicker
        {...data}
        selectedCourseIds={selectedCourseIds}
        seatError={seatError}
        seatErrorCourseId={conflictCourse?.courseId}
      />
    </div>
  );
}
