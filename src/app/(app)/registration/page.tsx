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
    sectionId?: string;
  }>;
}) {
  const params = await searchParams;
  const data = await getRegistrationOptions();
  const requestedIds = params.selected?.split(",").filter(Boolean);
  const selectedCourseIds = requestedIds
    ? data.courses
        .filter((course) => requestedIds.includes(course.courseId))
        .map((course) => course.courseId)
    : data.selectedCourseIds;
  const failedCourse = data.courses.find(
    (course) => course.courseId === params.courseId,
  );
  const failedSection = failedCourse?.sections.find(
    (section) => section.id === params.sectionId,
  );
  const seatError =
    params.error === "seat-taken" && failedCourse && failedSection
      ? {
          courseId: failedCourse.courseId,
          courseName: failedCourse.name,
          sectionNumber: failedSection.number,
          alternatives: failedCourse.sections
            .filter(
              (section) =>
                section.id !== failedSection.id &&
                section.seatsTaken < section.capacity,
            )
            .map((section) => ({
              sectionNumber: section.number,
              seatsLeft: section.capacity - section.seatsTaken,
            })),
        }
      : undefined;
  return (
    <div className="fixed inset-0 z-40 mx-auto max-w-[430px] overflow-y-auto bg-white px-4 pt-3">
      <PageHeader title="Course registration" backHref="/home" />
      <RegistrationPicker
        {...data}
        selectedCourseIds={selectedCourseIds}
        seatError={seatError}
      />
    </div>
  );
}
