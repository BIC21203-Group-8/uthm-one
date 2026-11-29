// Owner: Chen Yan · Design: screen 32 "My booking"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function MyBookingPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="My booking" backHref="/campus" />
      <Placeholder owner={`Chen Yan, id ${id}`} />
    </>
  );
}
