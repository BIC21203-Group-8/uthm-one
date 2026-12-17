"use client";

// The dashed "Upload file" box (screen 22) and the file being sent: a progress bar while it uploads
// (22b), or "Upload failed · Retry" (22c). Picking a file starts the upload straight away.
import { IconUpload, IconX } from "@tabler/icons-react";
import { put } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { fileSize } from "~/shared/files";
import { ProgressBar } from "~/shared/ui";
import { FileRow } from "./FileRow";

import { useT } from "~/shared/i18n/client";
const MAX_BYTES = 100 * 1024 * 1024; // keep in step with MAX_UPLOAD_BYTES in src/server/uploads.ts

type Upload =
  | { state: "sending"; file: File; sent: number; cancel: () => void }
  | { state: "failed"; file: File; error: string; retry: boolean };

type Props = {
  activityId: string;
  label: string; // "Upload file", "Upload for Group 4"
  hint: string;
  // Upload straight to the blob store (on Vercel), not through our server. See src/server/uploads.ts.
  direct: boolean;
};

export function FileUploader({ activityId, label, hint, direct }: Props) {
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

    if (direct) void sendDirect(file);
    else sendToServer(file);
  }

  function done() {
    // Show the saved file, then drop the progress row
    startTransition(() => {
      router.refresh();
      setUpload(null);
    });
  }

  function failed(file: File, error: string, retry: boolean) {
    setUpload({ state: "failed", file, error, retry });
  }

  // Locally: the file goes to our server in one request.
  function sendToServer(file: File) {
    const body = new FormData();
    body.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/activities/${activityId}/submission`);
    xhr.responseType = "json";
    const cancel = () => xhr.abort();

    xhr.upload.onprogress = (e) =>
      setUpload({ state: "sending", file, sent: e.loaded, cancel });
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return done();
      const message = (xhr.response as { error?: string } | null)?.error;
      failed(
        file,
        message ?? t("Upload failed · try again"),
        xhr.status >= 500,
      );
    };
    xhr.onerror = () =>
      failed(file, t("Upload failed · check your connection"), true);
    xhr.onabort = () => setUpload(null);

    setUpload({ state: "sending", file, sent: 0, cancel });
    xhr.send(body);
  }

  // On Vercel: ask our server for a token, put the file in the blob store, then tell our server.
  async function sendDirect(file: File) {
    const abort = new AbortController();
    const cancel = () => {
      abort.abort();
      setUpload(null);
    };
    setUpload({ state: "sending", file, sent: 0, cancel });

    try {
      const tokenRes = await fetch(
        `/api/activities/${activityId}/upload-token`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: file.name, size: file.size }),
          signal: abort.signal,
        },
      );
      const grant = (await tokenRes.json().catch(() => null)) as {
        token?: string;
        pathname?: string;
        error?: string;
      } | null;
      if (!tokenRes.ok || !grant?.token || !grant.pathname) {
        return failed(
          file,
          grant?.error ?? t("Upload failed · try again"),
          tokenRes.status >= 500,
        );
      }

      const blob = await put(grant.pathname, file, {
        access: "private",
        token: grant.token,
        multipart: file.size > 10 * 1024 * 1024,
        abortSignal: abort.signal,
        onUploadProgress: ({ loaded }) =>
          setUpload({ state: "sending", file, sent: loaded, cancel }),
      });

      const saveRes = await fetch(`/api/activities/${activityId}/submission`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: blob.url, name: file.name }),
        signal: abort.signal,
      });
      if (saveRes.ok) return done();
      const saved = (await saveRes.json().catch(() => null)) as {
        error?: string;
      } | null;
      failed(
        file,
        saved?.error ?? t("Upload failed · try again"),
        saveRes.status >= 500,
      );
    } catch {
      if (abort.signal.aborted) return; // cancelled
      failed(file, t("Upload failed · check your connection"), true);
    }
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
              onClick={() => upload.cancel()}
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
