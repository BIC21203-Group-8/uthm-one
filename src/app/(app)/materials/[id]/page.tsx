// Owner: Rui Long · Design: screen 11 "Lecture video"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function MaterialPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Lecture recording" backHref="/courses" />
      <Placeholder owner={`Rui Long, id ${id}`} />
    </>
  );
}
