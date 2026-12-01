// Owner: Huey Lym · Design: screen 05 "Announcement"
import { IconCalendar, IconDownload, IconFileTypePdf } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { getNotification } from "~/shared/data";
import { formatDateTime } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Button, Tag } from "~/shared/ui";

type Props = { params: Promise<{ id: string }> };

export default async function AnnouncementPage({ params }: Props) {
  const { id } = await params;
  const item = await getNotification(id);
  if (!item) notFound();

  return (
    <div className="space-y-3 pb-6">
      <PageHeader title="Announcement" backHref="/notifications" />

      <div className="space-y-3 px-4">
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

        {item.footnote && <p className="text-body">{item.footnote}</p>}

        {item.attachment && (
          <div className="space-y-2">
            <h2 className="text-body font-bold">Attachment</h2>
            <a
              href={item.attachment.url}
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

      {item.calendarLabel && (
        <div className="px-4 pt-3">
          <Button variant="primary">
            <IconCalendar className="size-5" /> {item.calendarLabel}
          </Button>
        </div>
      )}
    </div>
  );
}