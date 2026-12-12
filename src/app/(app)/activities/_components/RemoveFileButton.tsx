"use client";

import { IconX } from "@tabler/icons-react";
import { useState, useTransition } from "react";

import { removeOneFileAction, removeSubmissionAction } from "../[id]/actions";

// The round ✕ on a submitted file (screens 22 and 24). Asks first: the file is deleted.
// With fileId it removes that one file; without it, the whole submission (the old behaviour).
export function RemoveFileButton({
  activityId,
  fileId,
  fileName,
}: {
  activityId: string;
  fileId?: string;
  fileName: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex shrink-0 flex-col items-end">
      <button
        type="button"
        disabled={pending}
        aria-label={`Remove ${fileName}`}
        onClick={() => {
          if (!window.confirm(`Remove ${fileName}?`)) return;
          startTransition(async () => {
            const res = fileId
              ? await removeOneFileAction(activityId, fileId)
              : await removeSubmissionAction(activityId);
            setError(
              res.ok ? null : (res.error ?? "Could not remove the file."),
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
