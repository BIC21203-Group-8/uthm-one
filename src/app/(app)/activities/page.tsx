// Owner: Kai Teng · Design: screen 20 "All activities"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

export default function ActivitiesPage() {
  return (
    <>
      <PageHeader title="Activities" backHref="/home" />
      <Placeholder owner="Kai Teng" />
    </>
  );
}
