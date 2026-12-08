import { Suspense } from "react";

import { BottomNav } from "./BottomNav";
import { NavProgress } from "./NavProgress";
import { ScrollArea } from "./ScrollArea";
import { SidebarAccount } from "./SidebarAccount";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    // A page can hide the nav by rendering an element with data-hide-nav (a quiz in progress).
    // Pages made of cards (Home, Courses, ...) put data-wide on their top element to get a wider column on desktop.
    // Phone and tablet: nav along the bottom. Desktop (lg): nav becomes a rail on the left.
    <div className="flex h-dvh flex-col bg-white lg:flex-row [&:has([data-hide-nav])_main]:pb-0 [&:has([data-hide-nav])>nav]:hidden [&:has([data-wide])_main]:lg:max-w-6xl">
      <Suspense>
        <NavProgress />
      </Suspense>
      <ScrollArea>
        {/* The scroller is full width, so the wheel works in the side gutters; the page itself is a centred column. */}
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full px-4 pt-3 pb-20 outline-none lg:max-w-3xl lg:pt-8 lg:pb-10"
        >
          {children}
        </main>
      </ScrollArea>
      <BottomNav
        account={
          <Suspense>
            <SidebarAccount />
          </Suspense>
        }
      />
    </div>
  );
}
