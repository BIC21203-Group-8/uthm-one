// Owner: Kai Teng · Design: screens 22 "Individual assignment" and 24 "Group assignment"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function ActivityPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Assignment" backHref="/activities" />
      <Placeholder owner={`Kai Teng, id ${id}`} />
    </>
  );
}
