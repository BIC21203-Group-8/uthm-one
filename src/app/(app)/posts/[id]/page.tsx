// Owner: Rui Long · Design: screen 09 "Post and replies"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Post" backHref="/courses" />
      <Placeholder owner={`Rui Long, id ${id}`} />
    </>
  );
}
