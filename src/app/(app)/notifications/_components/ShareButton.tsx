"use client";

import { IconCheck, IconUpload } from "@tabler/icons-react";
import { useState } from "react";

export function ShareButton({ title, text }: { title: string; text: string }) {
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
      aria-label="Share"
      className="flex size-10 items-center justify-center rounded-full"
    >
      {copied ? <IconCheck className="size-5 text-green" /> : <IconUpload className="size-5" />}
    </button>
  );
}