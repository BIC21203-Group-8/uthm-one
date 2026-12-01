// Owner: Huey Lym · Design: screen 05 "Announcement"
import { IconCalendar, IconDownload, IconFileTypePdf } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { getNotification } from "~/shared/data";
import { formatDateTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Tag } from "~/shared/ui";

import { ShareButton } from "../_components/ShareButton";

type Props = { params: Promise<{ id: string }> };

export default async function AnnouncementPage({ params }: Props) {
  const { id } = await params;
  const item = await getNotification(id);
  if (!item) notFound();

  return (
    <div className="relative">
      <PageHeader title="Announcement" backHref="/notifications" />
      <div className="absolute right-4 top-0 flex h-12 items-center">
        <ShareButton title={item.title} text={item.summary} />
      </div>

      <div className="space-y-3 px-4 pb-6">
        <h1 className="text-heading font-extrabold">{item.title}</h1>
        <div className="flex items-center gap-2">
          <Tag colour={item.tag.colour}>{item.tag.label}</Tag>
          <span className="text-meta text-muted">{formatDateTime(item.createdAt)}</span>
        </div>

        {item.paragraphs.map((p, n) => (
          <p key={n} className="whitespace-pre-line text-body">{p}</p>
        ))}

        {item.facts && (
          <dl className="space-y-2 rounded-card bg-soft p-4">
            {item.facts.map((f) => (
              <div key={f.label} className="flex gap-4 text-meta">
                <dt className="w-28 shrink-0 text-muted">{f.label}</dt>
                <dd className="font-bold">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {item.exams && (
          <section className="space-y-2">
            <h2 className="text-body font-bold">Paper schedule</h2>
            <ul className="divide-y divide-rule rounded-card border border-rule">
              {item.exams.map((e) => (
                <li key={e.code} className="space-y-0.5 p-3">
                  <p className="text-meta font-bold">
                    {e.code} {e.name}
                  </p>
                  <p className="text-caption text-muted">
                    {formatDateTime(e.startsAt)} · {e.venue}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {item.footnote && <p className="text-body">{item.footnote}</p>}

        {item.attachment && (
          <div className="space-y-2">
            <h2 className="text-body font-bold">Attachment</h2>
            <a
              href={item.attachment.url}
              download={item.attachment.download ? "" : undefined}
              className="flex items-center gap-3 rounded-card border border-rule p-3"
            >
              <IconFileTypePdf className="size-8 shrink-0 text-red" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-meta font-bold">{item.attachment.name}</span>
                <span className="block text-caption text-muted">{item.attachment.meta}</span>
              </span>
              <IconDownload className="size-5 text-muted" />
            </a>
          </div>
        )}
      </div>

      {item.calendarUrl && item.calendarLabel && (
        <div className="sticky bottom-0 border-t border-rule bg-white px-4 py-3">
          <a
            href={item.calendarUrl}
            download=""
            className="flex items-center justify-center gap-2 rounded-button bg-blue py-3 text-body font-bold text-white"
          >
            <IconCalendar className="size-5" />
            {item.calendarLabel}
          </a>
        </div>
      )}
    </div>
  );
}