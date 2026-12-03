import { RouteSkeleton } from "~/shared/layout/RouteSkeleton";

// Switching tabs on a course: the photo header and tabs stay, only the tab's content shows placeholders.
export default function Loading() {
  return <RouteSkeleton inCourse />;
}
