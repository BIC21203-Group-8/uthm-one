"use client";

import { useActionState } from "react";
import { IconUpload } from "@tabler/icons-react";

import { SubmitButton } from "~/shared/ui";
import { uploadSubmission, type UploadResult } from "../actions";

const initial: UploadResult = { ok: false };

export function UploadForm({ activityId }: { activityId: string }) {
  const action = uploadSubmission.bind(null, activityId);
  const [state, formAction] = useActionState(action, initial);

  return (
    <form action={formAction} className="space-y-2">
      <label className="rounded-card border-rule text-blue block cursor-pointer border border-dashed p-4 text-center">
        <span className="flex items-center justify-center gap-1 font-bold">
          <IconUpload className="size-4" />
          <span className="text-meta">Upload file</span>
        </span>
        <span className="text-caption text-muted mt-1 block">
          Any file type · up to 100 MB · you can replace files until the due
          date
        </span>
        <input type="file" name="file" className="sr-only" required />
      </label>

      {state.error && <p className="text-caption text-red">{state.error}</p>}

      <SubmitButton variant="primary" pendingText="Uploading…">
        Submit
      </SubmitButton>
    </form>
  );
}
