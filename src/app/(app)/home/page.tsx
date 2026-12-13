// Owner: Huey Lym · Design: screen 03 "Home" (03b while loading)
import { Suspense } from "react";

import { getHomeHero } from "~/shared/data";

import { HomeContent } from "./_components/HomeContent";
import { HomeHero } from "./_components/HomeHero";
import { HomeSheet } from "./_components/HomeSheet";
import { HomeSkeleton } from "./_components/HomeSkeleton";

// The photo header loads first; the sheet under it fills in when its data is ready.
export default async function HomePage() {
  const hero = await getHomeHero();

  return (
    <div data-wide className="pb-6">
      <HomeHero
        greeting={`${hero.greeting}, ${hero.firstName}`}
        dateLabel={hero.dateLabel}
        unread={hero.unread}
      />
      <HomeSheet>
        <Suspense fallback={<HomeSkeleton />}>
          <HomeContent />
        </Suspense>
      </HomeSheet>
    </div>
  );
}
