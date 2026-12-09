import Image from "next/image";

import { BellButton } from "~/shared/ui";

import { HeroSlides } from "./HeroSlides";

type HomeHeroProps = {
  greeting?: string; // "Good afternoon, Ali"; leave out while loading for placeholder bars
  dateLabel?: string;
  unread?: number;
};

// The campus photo at the top of Home. The white sheet below overlaps its bottom edge.
export function HomeHero({ greeting, dateLabel, unread = 0 }: HomeHeroProps) {
  return (
    <section className="bg-blue relative -mx-4 -mt-3 flex min-h-70 flex-col text-white lg:mx-0 lg:mt-0 lg:min-h-60 lg:overflow-hidden lg:rounded-3xl">
      <HeroSlides />
      <div className="pointer-events-none relative flex flex-1 flex-col px-5 pt-6 pb-14 lg:pb-5">
        <div className="flex items-center justify-between lg:hidden">
          <Image
            src="/images/uthm-one-logo-white.png"
            alt="UTHM One"
            width={178}
            height={40}
            priority
          />
          <span className="pointer-events-auto">
            <BellButton count={unread} onPhoto />
          </span>
        </div>
        <div className="mt-auto pt-16 [text-shadow:0_1px_6px_rgb(0_0_0/0.55)]">
          {greeting ? (
            <>
              <h1 className="text-page-title font-extrabold">{greeting}</h1>
              <p className="text-meta mt-1 text-white/85">{dateLabel}</p>
            </>
          ) : (
            <div className="animate-pulse space-y-2.5" aria-hidden>
              <div className="h-7 w-56 rounded-full bg-white/30" />
              <div className="h-3.5 w-40 rounded-full bg-white/25" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
