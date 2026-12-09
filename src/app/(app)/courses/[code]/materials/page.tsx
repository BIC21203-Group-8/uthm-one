// Owner: Rui Long · Design: screens 10 and 10b "Course · materials"
import {
  IconChevronRight,
  IconDownload,
  IconExternalLink,
  IconFolder,
  IconPlayerPlay,
  IconSearch,
} from "@tabler/icons-react";
import Form from "next/form";
import Link from "next/link";
import { notFound } from "next/navigation";

import type { CourseTabPageProps } from "~/shared/course-tabs";
import {
  getCourseMaterials,
  type MaterialFile,
  type MaterialGroup,
} from "~/shared/data";
import { daysFromToday, formatDate } from "~/shared/dates";
import { getT } from "~/shared/i18n/server";
import type { Translator } from "~/shared/i18n/translate";
import { EmptyState, Tag } from "~/shared/ui";
import { FileIcon, fileLabel, fileSize } from "~/shared/ui/FileIcon";

type Props = CourseTabPageProps & {
  searchParams: Promise<{ q?: string }>;
};

export default async function MaterialsTab({ params, searchParams }: Props) {
  const t = await getT();
  const [{ code }, { q = "" }] = await Promise.all([params, searchParams]);
  const result = await getCourseMaterials(code, q);
  if (!result) notFound();

  // 10b: the course has no files at all
  if (result.total === 0) {
    return (
      <EmptyState
        icon={<IconFolder className="size-6" />}
        title={t("No files yet")}
        text={t("You'll get a notification when files are added.")}
      />
    );
  }

  const searching = q.trim() !== "";

  return (
    <div className="space-y-2 lg:max-w-3xl">
      <Form action={`/courses/${code}/materials`} role="search">
        <label className="bg-soft rounded-field focus-within:ring-blue/40 flex h-12 items-center gap-2 px-3 focus-within:ring-2">
          <IconSearch className="text-muted size-5 shrink-0" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t("Search files")}
            aria-label={t("Search files")}
            autoComplete="off"
            className="text-meta min-w-0 flex-1 bg-transparent outline-none"
          />
        </label>
      </Form>

      {result.groups.length === 0 ? (
        <EmptyState
          title={t("No files found")}
          text={t("Nothing matches “{q}”.", { q })}
        />
      ) : (
        <div className="divide-rule divide-y">
          {result.groups.map((group, i) => (
            // <details> opens and closes without any JavaScript. The newest week starts open,
            // and every week with a match is open while searching.
            <details
              key={group.week}
              open={searching || i === 0}
              className="group"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 py-3">
                <span className="bg-blue-soft text-blue rounded-field flex size-10 shrink-0 items-center justify-center">
                  <IconFolder className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-meta block font-bold">
                    {groupTitle(group, t)}
                  </span>
                  {group.week > 0 && (
                    <span className="text-caption text-muted block">
                      {weekLabel(group.latest, t)}
                    </span>
                  )}
                </span>
                <span className="text-caption text-muted group-open:hidden">
                  {group.files.length}{" "}
                  {group.files.length === 1 ? t("file") : t("files")}
                </span>
                <IconChevronRight className="text-muted size-5 shrink-0 transition group-open:rotate-90" />
              </summary>

              <div className="divide-rule divide-y pl-13">
                {group.files.map((file) => (
                  <FileRow key={file.id} file={file} t={t} />
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

function groupTitle(group: MaterialGroup, t: Translator): string {
  if (group.week === 0) return group.topic ?? t("Other files");
  return group.topic
    ? t("Week {week} · {topic}", { week: group.week, topic: group.topic })
    : t("Week {week}", { week: group.week });
}

// "This week" for the current week's files, otherwise the day they were added: "23 Nov"
function weekLabel(latest: Date, t: Translator): string {
  return daysFromToday(latest) >= -6
    ? t("This week")
    : t.date(formatDate(latest));
}

// "PDF · 2.4 MB", "ZIP · 380 KB", "Video · 48 min · captions", "Link"
function fileMeta(file: MaterialFile, t: Translator): string {
  if (file.kind === "link") return t("Link");
  if (file.kind === "video") {
    return [
      t("Video"),
      file.durationMin ? t("{n} min", { n: file.durationMin }) : null,
      file.captions ? t("captions") : null,
    ]
      .filter(Boolean)
      .join(" · ");
  }
  return [
    fileLabel(file.kind),
    file.sizeBytes ? fileSize(file.sizeBytes) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

const buttonStyle =
  "bg-soft text-blue flex size-10 shrink-0 items-center justify-center rounded-full";

function FileRow({ file, t }: { file: MaterialFile; t: Translator }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <FileIcon type={file.kind} />
      <div className="min-w-0 flex-1">
        <p className="text-meta flex items-center gap-2 font-semibold">
          <span className="truncate">{file.title}</span>
          {file.isNew && <Tag>{t("NEW")}</Tag>}
        </p>
        <p className="text-caption text-muted">{fileMeta(file, t)}</p>
      </div>

      {file.kind === "video" ? (
        <Link
          href={`/materials/${file.id}`}
          aria-label={t("Watch {name}", { name: file.title })}
          className={buttonStyle}
        >
          <IconPlayerPlay className="size-4 fill-current" />
        </Link>
      ) : file.url === "#" ? (
        // Sample data with no real file behind it ("#"). A download link to "#" would save this page,
        // so it only looks like the button, as the post attachments do.
        <span aria-hidden className={buttonStyle}>
          <IconDownload className="size-5" />
        </span>
      ) : file.kind === "link" ? (
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          aria-label={t("Open {name}", { name: file.title })}
          className={buttonStyle}
        >
          <IconExternalLink className="size-5" />
        </a>
      ) : (
        <a
          href={file.url}
          download
          aria-label={t("Download {name}", { name: file.title })}
          className={buttonStyle}
        >
          <IconDownload className="size-5" />
        </a>
      )}
    </div>
  );
}
