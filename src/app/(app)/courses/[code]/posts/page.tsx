// Owner: Rui Long · Design: screen 08 "Course · posts"
import { IconFolder, IconMessage, IconPin } from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { postTime } from "~/app/(app)/posts/_components/postTime";
import type { CourseTabPageProps } from "~/shared/course-tabs";
import { getCoursePosts, type FeedItem } from "~/shared/data";
import { Avatar, EmptyState } from "~/shared/ui";
import { FileIcon, fileLabel, fileSize } from "~/shared/ui/FileIcon";

import { getT } from "~/shared/i18n/server";
export default async function PostsTab({ params }: CourseTabPageProps) {
  const t = await getT();

  const { code } = await params;
  const feed = await getCoursePosts(code);
  if (!feed) notFound();

  if (feed.length === 0) {
    return (
      <EmptyState
        title={t("No posts yet")}
        text={t("Posts from your lecturer will show up here.")}
      />
    );
  }

  return (
    <div className="divide-rule divide-y lg:max-w-3xl">
      {feed.map((item) =>
        item.type === "post" ? (
          <PostRow key={`post-${item.id}`} post={item} />
        ) : (
          <MaterialRow
            key={`material-${item.id}`}
            material={item}
            code={code}
          />
        ),
      )}
    </div>
  );
}

type Post = Extract<FeedItem, { type: "post" }>;
type Material = Extract<FeedItem, { type: "material" }>;

async function PostRow({ post }: { post: Post }) {
  const t = await getT();

  return (
    <Link href={`/posts/${post.id}`} className="flex gap-3 py-4">
      <Avatar name={post.author} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-meta font-bold">{post.author}</p>
          <span className="text-caption text-muted shrink-0">
            {postTime(post.createdAt, t)}
          </span>
        </div>
        {post.pinned && (
          <p className="text-caption text-blue flex items-center gap-1 font-bold">
            <IconPin className="size-3.5" /> {t("Pinned")}
          </p>
        )}
        <p className="text-meta mt-1 line-clamp-3">{post.body}</p>
        <p className="text-caption text-muted mt-2 flex items-center gap-1.5">
          <IconMessage className="size-4" />
          {post.replyCount} {post.replyCount === 1 ? t("reply") : t("replies")}
        </p>
      </div>
    </Link>
  );
}

async function MaterialRow({
  material,
  code,
}: {
  material: Material;
  code: string;
}) {
  const t = await getT();

  return (
    <Link href={`/courses/${code}/materials`} className="flex gap-3 py-4">
      <span className="bg-soft text-muted flex size-10 shrink-0 items-center justify-center rounded-full">
        <IconFolder className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-meta font-bold">
            {t("New material in Week")} {material.week}
          </p>
          <span className="text-caption text-muted shrink-0">
            {postTime(material.createdAt, t)}
          </span>
        </div>
        <div className="rounded-card border-rule mt-2 flex items-center gap-3 border p-3">
          <FileIcon type={material.kind} />
          <div className="min-w-0 flex-1">
            <p className="text-meta truncate font-bold">{material.title}</p>
            <p className="text-caption text-muted">
              {material.sizeBytes
                ? fileSize(material.sizeBytes)
                : fileLabel(material.kind)}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
