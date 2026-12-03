import { PageSkeleton } from "~/shared/ui";

// Switching tabs on a course: the photo header and tabs stay, only the tab's content shows placeholders.
export default function Loading() {
  return <PageSkeleton header={false} />;
}
