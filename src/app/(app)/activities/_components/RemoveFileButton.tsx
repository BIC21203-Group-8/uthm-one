"use client";

import { IconX } from "@tabler/icons-react";
import { useState, useTransition } from "react";

import { removeFileAction } from "../[id]/actions";

import { useT } from "~/shared/i18n/client";
// The round ✕ on a submitted file (screens 22 and 24). Asks first: the file is deleted.
export function RemoveFileButton({
  activityId,
  fileId,
  fileName,
}: {
  activityId: string;
  fileId: string;
  fileName: string;
}) {
  const t = useT();

  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex shrink-0 flex-col items-end">
      <button
        type="button"
        disabled={pending}
        aria-label={t("Remove {fileName}", { fileName })}
        onClick={() => {
          if (!window.confirm(t("Remove {fileName}?", { fileName }))) return;
          startTransition(async () => {
            const res = await removeFileAction(activityId, fileId);
            setError(
              res.ok ? null : (res.error ?? t("Could not remove the file.")),
            );
          });
        }}
        className="bg-soft text-muted flex size-10 items-center justify-center rounded-full disabled:opacity-50"
      >
        <IconX className="size-5" />
      </button>
      {error && <p className="text-caption text-red mt-1">{error}</p>}
    </div>
  );
}
