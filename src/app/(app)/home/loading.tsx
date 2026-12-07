import { HomeHero } from "./_components/HomeHero";
import { HomeSheet } from "./_components/HomeSheet";
import { HomeSkeleton } from "./_components/HomeSkeleton";

// Design: screen 03b "Home · loading". The photo shows straight away; the greeting and sheet are placeholders.
export default function Loading() {
  return (
    <div className="pb-6">
      <HomeHero />
      <HomeSheet>
        <HomeSkeleton />
      </HomeSheet>
    </div>
  );
}
