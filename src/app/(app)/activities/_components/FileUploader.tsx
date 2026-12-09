"use client";

// The dashed "Upload file" box (screen 22) and the file being sent: a progress bar while it uploads
// (22b), or "Upload failed · Retry" (22c). Picking a file starts the upload straight away.
import { IconUpload, IconX } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { fileSize } from "~/shared/files";
import { ProgressBar } from "~/shared/ui";
import { FileRow } from "./FileRow";

import { useT } from "~/shared/i18n/client";
const MAX_BYTES = 100 * 1024 * 1024; // keep in step with MAX_UPLOAD_BYTES in src/server/uploads.ts

type Upload =
  | { state: "sending"; file: File; sent: number; xhr: XMLHttpRequest }
  | { state: "failed"; file: File; error: string; retry: boolean };

type Props = {
  activityId: string;
  label: string; // "Upload file", "Upload for Group 4"
  hint: string;
};

export function FileUploader({ activityId, label, hint }: Props) {
  const t = useT();

  const router = useRouter();
  const [upload, setUpload] = useState<Upload | null>(null);
  const [, startTransition] = useTransition();

  function send(file: File) {
    if (file.size > MAX_BYTES) {
      setUpload({
        state: "failed",
        file,
        error: t("Too large · max 100 MB"),
        retry: false,
      });
      return;
    }

    const body = new FormData();
    body.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/activities/${activityId}/submission`);
    xhr.responseType = "json";

    xhr.upload.onprogress = (e) =>
      setUpload({ state: "sending", file, sent: e.loaded, xhr });
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        // Show the saved file, then drop the progress row
        startTransition(() => {
          router.refresh();
          setUpload(null);
        });
      } else {
        const message = (xhr.response as { error?: string } | null)?.error;
        setUpload({
          state: "failed",
          file,
          error: message ?? t("Upload failed · try again"),
          retry: xhr.status >= 500,
        });
      }
    };
    xhr.onerror = () =>
      setUpload({
        state: "failed",
        file,
        error: t("Upload failed · check your connection"),
        retry: true,
      });
    xhr.onabort = () => setUpload(null);

    setUpload({ state: "sending", file, sent: 0, xhr });
    xhr.send(body);
  }

  const sending = upload?.state === "sending";

  return (
    <div className="space-y-3">
      {upload?.state === "sending" && (
        <FileRow
          name={upload.file.name}
          detail={t("Uploading · {v0} of {v1}", {
            v0: fileSize(upload.sent),
            v1: fileSize(upload.file.size),
          })}
          action={
            <button
              type="button"
              aria-label={t("Cancel upload")}
              onClick={() => upload.xhr.abort()}
              className="bg-soft text-muted flex size-10 shrink-0 items-center justify-center rounded-full"
            >
              <IconX className="size-5" />
            </button>
          }
        >
          <div className="mt-2 pl-11">
            <ProgressBar percent={(upload.sent / upload.file.size) * 100} />
          </div>
        </FileRow>
      )}

      {upload?.state === "failed" && (
        <FileRow
          name={upload.file.name}
          detail={
            <span className="text-red font-semibold">{upload.error}</span>
          }
          action={
            upload.retry ? (
              <button
                type="button"
                onClick={() => send(upload.file)}
                className="text-meta text-blue shrink-0 px-2 font-bold"
              >
                {t("Retry")}
              </button>
            ) : (
              <button
                type="button"
                aria-label={t("Dismiss")}
                onClick={() => setUpload(null)}
                className="bg-soft text-muted flex size-10 shrink-0 items-center justify-center rounded-full"
              >
                <IconX className="size-5" />
              </button>
            )
          }
        />
      )}

      <label
        className={`rounded-card border-rule block border-2 border-dashed px-4 py-4 text-center ${
          sending ? "opacity-50" : "cursor-pointer"
        }`}
      >
        <span className="text-meta text-blue flex items-center justify-center gap-1.5 font-bold">
          <IconUpload className="size-4" />
          {label}
        </span>
        <span className="text-caption text-muted mt-1 block">{hint}</span>
        <input
          type="file"
          className="sr-only"
          disabled={sending}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ""; // so the same file can be picked again
            if (file) send(file);
          }}
        />
      </label>
    </div>
  );
}
