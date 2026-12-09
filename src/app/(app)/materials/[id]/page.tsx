// Owner: Rui Long · Design: screen 11 "Lecture video"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

import { getT } from "~/shared/i18n/server";
type Props = { params: Promise<{ id: string }> };

export default async function MaterialPage({ params }: Props) {
  const t = await getT();

  const { id } = await params;
  return (
    <>
      <PageHeader title={t("Lecture recording")} backHref="/courses" />
      <Placeholder owner={`Rui Long, id ${id}`} />
    </>
  );
}
