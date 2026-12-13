// Owner: Huey Lym · Design: screen 05 "Announcement"
import {
  IconCalendar,
  IconDownload,
  IconExternalLink,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { getNotification, type NotificationItem } from "~/shared/data";
import { formatDateTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { FileIcon, Tag } from "~/shared/ui";

import { ShareButton } from "../_components/ShareButton";

import { getT } from "~/shared/i18n/server";
type Props = { params: Promise<{ id: string }> };

export default async function AnnouncementPage({ params }: Props) {
  const t = await getT();

  const { id } = await params;
  const item = await getNotification(id);
  if (!item) notFound();

  return (
    <div>
      <PageHeader
        title={t("Announcement")}
        backHref="/notifications"
        right={<ShareButton title={item.title} text={item.summary} />}
      />

      <div className="space-y-3 pb-6">
        <h1 className="text-heading font-extrabold">{item.title}</h1>
        <div className="flex items-center gap-2">
          <Tag colour={item.tag.colour}>{item.tag.label}</Tag>
          <span className="text-meta text-muted">
            {t.date(formatDateTime(item.createdAt))}
          </span>
        </div>

        {item.paragraphs.map((p, n) => (
          <p key={n} className="text-body whitespace-pre-line">
            {p}
          </p>
        ))}

        {item.facts && (
          <dl className="rounded-card bg-soft space-y-2 p-4">
            {item.facts.map((f) => (
              <div key={f.label} className="text-meta flex gap-4">
                <dt className="text-muted w-20 shrink-0 sm:w-28">{f.label}</dt>
                <dd className="font-bold">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {item.exams && (
          <section className="space-y-2">
            <h2 className="text-body font-bold">{t("Paper schedule")}</h2>
            <ul className="divide-rule rounded-card border-rule divide-y border">
              {item.exams.map((e) => (
                <li key={e.code} className="space-y-0.5 p-3">
                  <p className="text-meta font-bold">
                    {e.code} {e.name}
                  </p>
                  <p className="text-caption text-muted">
                    {t.date(formatDateTime(e.startsAt))} · {e.venue}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {item.footnote && <p className="text-body">{item.footnote}</p>}

        {item.attachment && (
          <div className="space-y-2">
            <h2 className="text-body font-bold">{t("Attachment")}</h2>
            {/* "#" is sample data with no file: a download link to it would save this page */}
            {item.attachment.url === "#" ? (
              <div className={attachmentStyle}>
                <AttachmentContent attachment={item.attachment} />
              </div>
            ) : (
              <a
                href={item.attachment.url}
                download={item.attachment.download ? "" : undefined}
                className={attachmentStyle}
              >
                <AttachmentContent attachment={item.attachment} />
              </a>
            )}
          </div>
        )}
      </div>

      {item.calendarUrl && item.calendarLabel && (
        <div className="border-rule sticky bottom-0 border-t bg-white px-4 py-3">
          <a
            href={item.calendarUrl}
            download=""
            className="rounded-button bg-blue text-body flex items-center justify-center gap-2 py-3 font-bold text-white"
          >
            <IconCalendar className="size-5" />
            {item.calendarLabel}
          </a>
        </div>
      )}
    </div>
  );
}

const attachmentStyle =
  "rounded-card border-rule flex items-center gap-3 border p-3";

function AttachmentContent({
  attachment,
}: {
  attachment: NonNullable<NotificationItem["attachment"]>;
}) {
  const type = attachment.type ?? "pdf";
  return (
    <>
      <FileIcon type={type} />
      <span className="min-w-0 flex-1">
        <span className="text-meta block truncate font-bold">
          {attachment.name}
        </span>
        <span className="text-caption text-muted block">{attachment.meta}</span>
      </span>
      {type === "video" ? (
        <IconPlayerPlay className="text-muted size-5 fill-current" />
      ) : type === "link" ? (
        <IconExternalLink className="text-muted size-5" />
      ) : (
        <IconDownload className="text-muted size-5" />
      )}
    </>
  );
}
