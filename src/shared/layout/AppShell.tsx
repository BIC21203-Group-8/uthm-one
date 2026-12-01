import { BottomNav } from "./BottomNav";
import { ScrollArea } from "./ScrollArea";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex h-dvh flex-col bg-white sm:max-w-107.5">
      <ScrollArea>
        <main className="px-4 pt-3 pb-24">{children}</main>
      </ScrollArea>
      <BottomNav />
    </div>
  );
}
