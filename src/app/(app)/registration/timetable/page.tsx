// Owner: Jia Hong · Design: screen 18 "Registration · timetable"
import { redirect } from "next/navigation";

import { getRegistrationOptions, getTimetableChoices } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { TimetableChooser } from "../_components/TimetableChooser";

import { getT } from "~/shared/i18n/server";
export default async function TimetablePage({
  searchParams,
}: {
  searchParams: Promise<{ courses?: string; error?: string }>;
}) {
  const t = await getT();

  const params = await searchParams;
  const courseIds = params.courses?.split(",").filter(Boolean) ?? [];
  if (!courseIds.length) redirect("/registration");
  const [found, data] = await Promise.all([
    getTimetableChoices(courseIds),
    getRegistrationOptions(),
  ]);
  // Once registered, show the timetable that was saved instead of fitting a new one
  const registered =
    data.registered.length > 0 &&
    data.registered.length === courseIds.length &&
    data.registered.every((item) => courseIds.includes(item.courseId));
  const choices = registered ? [data.registered] : found;
  const courses = data.courses.filter((course) =>
    courseIds.includes(course.courseId),
  );
  return (
    <div
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col"
    >
      <PageHeader title={t("Your timetable")} backHref="/registration" />
      <TimetableChooser
        choices={choices}
        courses={courses}
        session={data.session}
        error={params.error}
        registered={registered}
      />
    </div>
  );
}
