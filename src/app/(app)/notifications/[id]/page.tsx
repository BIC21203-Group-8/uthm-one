// Owner: Huey Lym · Design: screen 05 "Announcement"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function AnnouncementPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Announcement" backHref="/notifications" />
      <Placeholder owner={`Huey Lym, id ${id}`} />
    </>
  );
}
