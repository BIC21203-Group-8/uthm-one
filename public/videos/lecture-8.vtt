// Owner: Rui Long · Design: screen 09 "Post and replies"
import { IconPin } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { getPost } from "~/shared/data";
import { formatDate, formatTime, timeAgo } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Avatar, EmptyState } from "~/shared/ui";
import { FileIcon, fileSize } from "~/shared/ui/FileIcon";
import { ReplyForm } from "./_components/ReplyForm";

import { getT } from "~/shared/i18n/server";
type Props = { params: Promise<{ id: string }> };

export default async function PostPage({ params }: Props) {
  const t = await getT();

  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();

  const paragraphs = post.body.split("\n\n"); // a blank line starts a new paragraph
  const count = post.replies.length;

  return (
    // data-hide-nav: the reply box takes the place of the bottom nav (screen 09)
    <div
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col"
    >
      <PageHeader
        title={t("Post")}
        backHref={`/courses/${post.course.code}/posts`}
      />

      <article className="flex gap-3">
        <Avatar name={post.author} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-meta font-bold">{post.author}</p>
            <span className="text-caption text-muted shrink-0">
              {t.date(formatDate(post.createdAt, true))} ·{" "}
              {t.date(formatTime(post.createdAt))}
            </span>
          </div>
          {post.pinned && (
            <p className="text-caption text-blue flex items-center gap-1 font-bold">
              <IconPin className="size-3.5" /> {t("Pinned")}
            </p>
          )}
          {paragraphs.map((text, i) => (
            <p key={i} className="text-meta">
              {text}
            </p>
          ))}
          {post.attachmentName && (
            <Attachment
              name={post.attachmentName}
              url={post.attachmentUrl}
              sizeBytes={post.attachmentSizeBytes}
            />
          )}
        </div>
      </article>

      <section className="border-rule mt-4 border-t pt-3">
        <h2 className="text-caption text-muted font-bold">
          {count} {count === 1 ? t("reply") : t("replies")}
        </h2>
        {count === 0 && (
          // nobody has replied yet
          <div className="mt-3 pb-4">
            <EmptyState
              title={t("No replies yet")}
              text={t("Be the first to reply.")}
              boxed
            />
          </div>
        )}
        <div className={count > 0 ? "mt-3 space-y-3 pb-4" : "hidden"}>
          {post.replies.map((reply) => (
            <div key={reply.id} className="flex gap-3">
              <Avatar name={reply.author} size="sm" />
              <div
                className={`rounded-card min-w-0 flex-1 px-3 py-2 ${
                  reply.byLecturer ? "bg-blue-soft" : "bg-soft"
                }`}
              >
                <p className="text-caption font-bold">
                  {reply.author}{" "}
                  <span className="text-muted font-medium">
                    {t.date(timeAgo(reply.createdAt))}
                  </span>
                </p>
                <p className="text-meta">{reply.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ReplyForm postId={post.id} />
    </div>
  );
}

// The file card under a post. It is a link only when the file has a real address ("#" is the sample data's stand-in).
function Attachment({
  name,
  url,
  sizeBytes,
}: {
  name: string;
  url: string | null;
  sizeBytes: number | null;
}) {
  const className =
    "rounded-card border-rule flex items-center gap-3 border p-3";
  const content = (
    <>
      <FileIcon type={name} />
      <span className="min-w-0 flex-1">
        <span className="text-meta block truncate font-bold">
          {name.replace(/\.[^.]+$/, "")}
        </span>
        {sizeBytes && (
          <span className="text-caption text-muted block">
            {fileSize(sizeBytes)}
          </span>
        )}
      </span>
    </>
  );
  return url && url !== "#" ? (
    <a href={url} className={className}>
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}