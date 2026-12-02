// Owner: Jia Hong · Design: screen 17 "Registration"
import { getRegistrationOptions } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { RegistrationPicker } from "./_components/RegistrationPicker";

export default async function RegistrationPage() {
  const data = await getRegistrationOptions();
  return (
    <div className="fixed inset-0 z-40 mx-auto max-w-[430px] overflow-y-auto bg-white px-4 pt-3">
      <PageHeader title="Course registration" backHref="/home" />
      <RegistrationPicker {...data} />
    </div>
  );
}
