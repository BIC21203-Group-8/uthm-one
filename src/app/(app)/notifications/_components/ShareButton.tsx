"use client";

import { IconCheck, IconUpload } from "@tabler/icons-react";
import { useState } from "react";

import { useT } from "~/shared/i18n/client";
export function ShareButton({ title, text }: { title: string; text: string }) {
  const t = useT();

  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // user closed the share sheet
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not allowed
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      aria-label={t("Share")}
      className="flex size-10 items-center justify-center rounded-full"
    >
      {copied ? (
        <IconCheck className="text-green size-5" />
      ) : (
        <IconUpload className="size-5" />
      )}
    </button>
  );
}
