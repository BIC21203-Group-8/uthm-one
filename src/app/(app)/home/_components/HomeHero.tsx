import Image from "next/image";

import { BellButton } from "~/shared/ui";

type HomeHeroProps = {
  greeting?: string; // "Good afternoon, Ali"; leave out while loading for placeholder bars
  dateLabel?: string;
  unread?: number;
};

// The campus photo at the top of Home. The white sheet below overlaps its bottom edge.
export function HomeHero({ greeting, dateLabel, unread = 0 }: HomeHeroProps) {
  return (
    <section className="bg-blue relative -mx-4 -mt-3 flex min-h-70 flex-col text-white lg:mx-0 lg:mt-0 lg:min-h-60 lg:overflow-hidden lg:rounded-3xl">
      {/* next/image: resized and compressed for the phone instead of the full 700 KB photo */}
      <Image
        src="/images/home-banner.jpg"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 1024px, 100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-linear-to-b from-black/55 via-black/20 to-black/50" />
      <div className="relative flex flex-1 flex-col px-5 pt-6 pb-14">
        <div className="flex items-center justify-between lg:hidden">
          <Image
            src="/images/uthm-one-logo-white.png"
            alt="UTHM One"
            width={178}
            height={40}
            priority
          />
          <BellButton count={unread} onPhoto />
        </div>
        <div className="mt-auto pt-16">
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
