// Owner: Rui Long · Design: screen 11 "Lecture video"
import { IconBadgeCc, IconDownload } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { getMaterial } from "~/shared/data";
import { formatDate } from "~/shared/dates";
import { getT } from "~/shared/i18n/server";
import { PageHeader } from "~/shared/layout/PageHeader";
import { fileLabel, fileSize } from "~/shared/ui/FileIcon";
import { VideoPlayer } from "./_components/VideoPlayer";

type Props = { params: Promise<{ id: string }> };

export default async function MaterialPage({ params }: Props) {
  const t = await getT();
  const { id } = await params;
  const material = await getMaterial(id);
  if (!material) notFound();

  // Only files under /videos (or a full web address) can be played or downloaded. The sample data
  // links most files to "#".
  const playable =
    material.url.startsWith("/") || material.url.startsWith("http");
  // "Lecture 8: Forms and validation" (screen 11)
  const heading =
    material.kind === "video" && material.topic && material.week > 0
      ? t("Lecture {week}: {topic}", {
          week: material.week,
          topic: material.topic,
        })
      : material.title;

  return (
    <div className="lg:max-w-3xl">
      <PageHeader
        title={material.title}
        backHref={`/courses/${material.courseCode}/materials`}
      />

      {material.kind === "video" && (
        // -mx-4 lets the dark band reach the screen edges; on desktop it is a rounded box instead
        <div className="bg-ink -mx-4 lg:mx-0 lg:overflow-hidden lg:rounded-3xl">
          {playable ? (
            <VideoPlayer
              src={material.url}
              captionsSrc={material.captionsUrl}
              captionsLabel={material.captions ?? "English"}
            />
          ) : (
            <div className="text-meta flex aspect-video items-center justify-center px-6 text-center text-white/80">
              {t("This recording isn't available yet.")}
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 pt-4">
        <div>
          <h2 className="text-card-title font-extrabold">{heading}</h2>
          <p className="text-caption text-muted">
            {[
              material.lecturer,
              t.date(formatDate(material.createdAt)),
              material.durationMin
                ? t("{n} min", { n: material.durationMin })
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>

        {material.captions && (
          <div className="rounded-card border-rule text-meta flex items-center gap-3 border px-4 py-3">
            <IconBadgeCc className="text-muted size-5" />
            <span className="flex-1 font-semibold">{t("Captions")}</span>
            <span className="text-blue font-bold">{material.captions}</span>
          </div>
        )}
        {playable && (
          <a
            href={material.url}
            download
            className="rounded-card border-rule text-meta flex items-center gap-3 border px-4 py-3"
          >
            <IconDownload className="text-muted size-5" />
            <span className="flex-1 font-semibold">{t("Download")}</span>
            <span className="text-blue font-bold">
              {[
                fileLabel(material.kind === "video" ? "mp4" : material.kind),
                material.sizeBytes ? fileSize(material.sizeBytes) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
