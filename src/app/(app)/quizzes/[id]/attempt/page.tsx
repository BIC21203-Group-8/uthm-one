// Owner: Huey Lym · Design: screens 27–29 (question, no connection, check answers, submitted, time's up)
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function QuizAttemptPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Quiz" backHref="/courses" />
      <Placeholder owner={`Huey Lym, id ${id}`} />
    </>
  );
}
