import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh max-w-[430px] bg-white">
      <main className="px-4 pt-3 pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}
