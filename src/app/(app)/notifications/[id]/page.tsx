// Owner: Huey Lym · Design: screen 05 "Announcement"
import { notFound } from "next/navigation";

import { getNotification } from "~/shared/data";
import { formatDateTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Tag } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function AnnouncementPage({ params }: Props) {
  const { id } = await params;
  const post = await getNotification(id);
  if (!post) notFound();

  return (
    <div className="space-y-3">
      <PageHeader title="Announcement" backHref="/notifications" />
      <div className="space-y-3 px-4">
        <h1 className="text-heading font-extrabold">{post.title}</h1>
        <div className="flex items-center gap-2">
          <Tag colour="blue">{post.course.shortName}</Tag>
          <span className="text-meta text-muted">
            {post.author} · {formatDateTime(post.createdAt)}
          </span>
        </div>
        <p className="whitespace-pre-line text-body">{post.body}</p>
      </div>
    </div>
  );
}