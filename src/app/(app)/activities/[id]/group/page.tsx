// Owner: Kai Teng · Design: screen 23 "Choose a group"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function ChooseGroupPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Choose a group" backHref="/activities" />
      <Placeholder owner={`Kai Teng, id ${id}`} />
    </>
  );
}
