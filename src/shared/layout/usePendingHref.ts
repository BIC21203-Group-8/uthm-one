"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

// Remembers which link was just tapped, so a tab or option can look selected straight away
// instead of only once the next page has arrived from the server.
// Forgotten by itself as soon as the URL changes.
export function usePendingHref() {
  const url = `${usePathname()}?${useSearchParams().toString()}`;
  const [pending, setPending] = useState<{ value: string; from: string }>();

  const current = pending?.from === url ? pending.value : undefined;
  const set = (value: string) => setPending({ value, from: url });
  return [current, set] as const;
}
