// A file with its type, size and when it came: "lab7_report_ali.pdf / PDF · 1.2 MB · uploaded 25 Nov, 12:19 PM"
// (screens 22 and 24). Put a download or remove button in `action`.
import { IconDownload } from "@tabler/icons-react";

import { fileSize, fileType } from "~/shared/files";
import { FileIcon } from "~/shared/ui";

type Props = {
  name: string;
  sizeBytes?: number | null;
  detail?: React.ReactNode; // after the size, e.g. "uploaded 25 Nov, 12:19 PM" or "by Hakim, 26 Nov"
  action?: React.ReactNode;
  children?: React.ReactNode; // under the row, e.g. a progress bar
};

export function FileRow({ name, sizeBytes, detail, action, children }: Props) {
  return (
    <div className="py-1">
      <div className="flex items-center gap-3">
        <FileIcon type={name} />
        <div className="min-w-0 flex-1">
          <p className="text-meta truncate font-bold">{name}</p>
          <p className="text-caption text-muted truncate">
            {fileType(name)}
            {sizeBytes != null && ` · ${fileSize(sizeBytes)}`}
            {detail && <> · {detail}</>}
          </p>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

// The round download button on the right of a file row.
export function DownloadButton({
  href,
  label,
}: {
  href: string;
  label: string; // read out by screen readers, e.g. "Download lab7.pdf" (translated by the page)
}) {
  return (
    <a
      href={href}
      download
      aria-label={label}
      className="bg-soft text-blue flex size-10 shrink-0 items-center justify-center rounded-full"
    >
      <IconDownload className="size-5" />
    </a>
  );
}
