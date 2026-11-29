// Owner: Jia Hong · Design: screen 18 "Registration · timetable"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

export default function TimetablePage() {
  return (
    <>
      <PageHeader title="Your timetable" backHref="/registration" />
      <Placeholder owner="Jia Hong" />
    </>
  );
}
