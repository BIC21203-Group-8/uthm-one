"use client"; // tracks the route so the new page starts at the top

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// The scrolling part of the app. The header sits still and only this area moves.
export function ScrollArea({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Next scrolls the window on navigation, but our scroller is not the window.
  // Reset it when the page changes; switching ?tab= keeps the same pathname, so it stays put.
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div
      ref={ref}
      className="min-h-0 flex-1 [scroll-padding-bottom:6rem] overflow-y-auto overscroll-contain"
    >
      {children}
    </div>
  );
}
