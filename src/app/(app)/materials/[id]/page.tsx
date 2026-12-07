// Owner: Rui Long · Design: screen 11 "Lecture video"
import { IconBadgeCc, IconDownload } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { getMaterial } from "~/shared/data";
import { formatDate } from "~/shared/dates";
import { PageHeader } from "~/shared/layout/PageHeader";
import { fileLabel, fileSize } from "~/shared/ui/FileIcon";
import { VideoPlayer } from "./_components/VideoPlayer";

type Props = { params: Promise<{ id: string }> };

export default async function MaterialPage({ params }: Props) {
  const { id } = await params;
  const material = await getMaterial(id);
  if (!material) notFound();

  // Only files under /videos (or a full web address) can be played. The sample data links most files to "#".
  const playable =
    material.url.startsWith("/") || material.url.startsWith("http");
  const heading = material.topic
    ? `Week ${material.week}: ${material.topic}`
    : material.title;

  return (
    <div>
      <PageHeader
        title={material.title}
        backHref={`/courses/${material.courseCode}/materials`}
      />

      {material.kind === "video" && (
        // -mx-4 lets the dark band reach the screen edges
        <div className="bg-ink -mx-4">
          {playable ? (
            <VideoPlayer
              src={material.url}
              captionsSrc={material.captionsUrl}
            />
          ) : (
            <div className="text-meta flex aspect-video items-center justify-center px-6 text-center text-white/80">
              This recording isn&apos;t available yet.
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
              formatDate(material.createdAt),
              material.durationMin ? `${material.durationMin} min` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>

        <div className="divide-rule rounded-card border-rule divide-y overflow-hidden border">
          {material.captions && (
            <div className="text-meta flex items-center gap-3 px-4 py-3">
              <IconBadgeCc className="text-muted size-5" />
              <span className="flex-1 font-semibold">Captions</span>
              <span className="text-blue font-bold">{material.captions}</span>
            </div>
          )}
          <a
            href={material.url}
            download
            className="text-meta flex items-center gap-3 px-4 py-3"
          >
            <IconDownload className="text-muted size-5" />
            <span className="flex-1 font-semibold">Download</span>
            <span className="text-blue font-bold">
              {[
                fileLabel(material.kind === "video" ? "mp4" : material.kind),
                material.sizeBytes ? fileSize(material.sizeBytes) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}