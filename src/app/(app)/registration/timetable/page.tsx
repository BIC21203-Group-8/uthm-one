// Owner: Jia Hong · Design: screen 18 "Registration · timetable"
import { redirect } from "next/navigation";

import { getRegistrationOptions, getTimetableChoices } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { TimetableChooser } from "../_components/TimetableChooser";

export default async function TimetablePage({
  searchParams,
}: {
  searchParams: Promise<{ courses?: string; error?: string }>;
}) {
  const params = await searchParams;
  const courseIds = params.courses?.split(",").filter(Boolean) ?? [];
  if (!courseIds.length) redirect("/registration");
  const [choices, data] = await Promise.all([
    getTimetableChoices(courseIds),
    getRegistrationOptions(),
  ]);
  const courses = data.courses.filter((course) =>
    courseIds.includes(course.courseId),
  );
  return (
    <div className="fixed inset-0 z-40 mx-auto max-w-[430px] overflow-y-auto bg-white px-4 pt-3">
      <PageHeader title="Your timetable" backHref="/registration" />
      <TimetableChooser
        choices={choices}
        courses={courses}
        session={data.session}
        error={params.error}
      />
    </div>
  );
}
