"use client"; // listens for taps on links and watches the URL

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

// A thin blue bar across the top while a tapped link is loading, so every tap visibly does something,
// even ones that keep the same page (switching ?tab=) and so have no loading skeleton.
export function NavProgress() {
  const url = `${usePathname()}?${useSearchParams().toString()}`;
  const [state, setState] = useState<{
    phase: "idle" | "loading" | "done";
    from: string;
  }>({ phase: "idle", from: url });

  // The URL changed: the new page (or its skeleton) is showing, so finish the bar.
  if (state.phase === "loading" && state.from !== url) {
    setState({ phase: "done", from: url });
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a?.href || a.hasAttribute("download")) return;
      if (a.target && a.target !== "_self") return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin || to.pathname.startsWith("/api/"))
        return;
      if (to.pathname === location.pathname && to.search === location.search)
        return; // same page, or a #link
      setState({
        phase: "loading",
        from: location.pathname + "?" + location.search.slice(1),
      });
    }
    // Capture phase: <Link> cancels the click's default action, which a normal listener would see too late.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // While loading, the old page fades a little (see globals.css), so it's clear it's about to change.
  // Mostly matters when switching ?tab=: the old list stays until the new one arrives.
  useEffect(() => {
    document.documentElement.toggleAttribute(
      "data-navigating",
      state.phase === "loading",
    );
  }, [state.phase]);

  // Fade out after finishing; give up after 20 s if the page never arrives.
  useEffect(() => {
    if (state.phase === "idle") return;
    const t = setTimeout(
      () => setState((s) => ({ ...s, phase: "idle" })),
      state.phase === "done" ? 300 : 20000,
    );
    return () => clearTimeout(t);
  }, [state]);

  if (state.phase === "idle") return null;
  return (
    <div
      aria-hidden
      className={`bg-blue fixed inset-x-0 top-0 z-[60] h-0.5 origin-left ${
        state.phase === "done"
          ? "opacity-0 transition-opacity duration-300"
          : ""
      }`}
      style={
        state.phase === "loading"
          ? {
              animation:
                "nav-progress 8s cubic-bezier(0.1, 0.7, 0.2, 1) 150ms both",
            }
          : undefined
      }
    />
  );
}
