// Owner: Huey Lym · Design: screen 26 "Quiz · start"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function QuizStartPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Quiz" backHref="/courses" />
      <Placeholder owner={`Huey Lym, id ${id}`} />
    </>
  );
}
