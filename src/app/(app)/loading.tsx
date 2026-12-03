import { RouteSkeleton } from "~/shared/layout/RouteSkeleton";

// Shown the moment a link is tapped, until the page arrives. See RouteSkeleton.
export default function Loading() {
  return <RouteSkeleton />;
}
