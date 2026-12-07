// Owner: Jia Hong · Design: screen 17 "Registration"
import { getRegistrationOptions } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { RegistrationPicker } from "./_components/RegistrationPicker";

export default async function RegistrationPage() {
  const data = await getRegistrationOptions();
  return (
    <div data-hide-nav className="flex min-h-[calc(100dvh-0.75rem)] flex-col">
      <PageHeader title="Course registration" backHref="/home" />
      <RegistrationPicker {...data} />
    </div>
  );
}
