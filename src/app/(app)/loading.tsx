import { PageSkeleton } from "~/shared/ui";

// Shown straight away when you tap a link inside the app, so the tap always does something,
// then swapped for the real page once the server has it ready. Home has its own (home/loading.tsx).
export default function Loading() {
  return <PageSkeleton />;
}
