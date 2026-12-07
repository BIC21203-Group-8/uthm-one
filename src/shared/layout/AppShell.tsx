import { Suspense } from "react";

import { BottomNav } from "./BottomNav";
import { NavProgress } from "./NavProgress";
import { ScrollArea } from "./ScrollArea";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    // A page can hide the bottom nav by rendering an element with data-hide-nav (a quiz in progress).
    <div className="mx-auto flex h-dvh flex-col bg-white sm:max-w-107.5 [&:has([data-hide-nav])_main]:pb-0 [&:has([data-hide-nav])>nav]:hidden">
      <Suspense>
        <NavProgress />
      </Suspense>
      <ScrollArea>
        <main className="px-4 pt-3 pb-24">{children}</main>
      </ScrollArea>
      <BottomNav />
    </div>
  );
}
