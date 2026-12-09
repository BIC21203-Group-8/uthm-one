// Owner: Chen Yan · Design: screen 31 "Court booking" (31b: slot taken)
//
//   page.tsx                       server: works out the week of slots for the chosen sport and court
//   _components/BookingFilters     browser: the Sport and Court boxes (they change the URL)
//   _components/SlotGrid           browser: picking a slot, the Book bar, the "just booked" message
//   actions.ts                     server: books the court
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import Link from "next/link";

import { getCourtWeek, SPORTS } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";

import { BookingFilters } from "./_components/BookingFilters";
import { SlotGrid } from "./_components/SlotGrid";

import { getT } from "~/shared/i18n/server";
type Props = {
  searchParams: Promise<{ sport?: string; court?: string; week?: string }>;
};

function weekHref(sport: string, court: string | null, week: string) {
  const q = new URLSearchParams({ sport, week });
  if (court) q.set("court", court);
  return `/campus/booking?${q.toString()}`;
}

function WeekArrow({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: React.ReactNode;
}) {
  const box =
    "rounded-field border-rule flex size-9 items-center justify-center border";
  return href ? (
    <Link href={href} replace scroll={false} aria-label={label} className={box}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={`${box} text-rule`}>
      {children}
    </span>
  );
}

export default async function CampusBookingPage({ searchParams }: Props) {
  const t = await getT();

  const { sport, court, week } = await searchParams;
  const data = await getCourtWeek(sport, court, week);

  return (
    // The Book bar takes the place of the bottom nav on this screen (31).
    <div
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col"
    >
      <PageHeader title={t("Book a court")} backHref="/campus" />

      <div className="space-y-3">
        <BookingFilters
          sports={SPORTS.map((s) => ({ slug: s.slug, name: s.name }))}
          sport={data.sport.slug}
          courts={data.sport.courts}
          court={data.court}
          week={data.week}
        />

        <div className="flex items-center justify-between">
          <WeekArrow
            href={
              data.prevWeek &&
              weekHref(data.sport.slug, data.court, data.prevWeek)
            }
            label={t("Previous week")}
          >
            <IconChevronLeft className="size-5" />
          </WeekArrow>
          <div className="text-center">
            <p className="text-meta font-extrabold">{data.weekLabel}</p>
            <p className="text-caption text-muted">{data.weekNote}</p>
          </div>
          <WeekArrow
            href={
              data.nextWeek &&
              weekHref(data.sport.slug, data.court, data.nextWeek)
            }
            label={t("Next week")}
          >
            <IconChevronRight className="size-5" />
          </WeekArrow>
        </div>
      </div>

      {/* A new key starts a fresh selection when the sport, court or week changes */}
      <SlotGrid
        key={`${data.sport.slug}|${data.court}|${data.week}`}
        data={data}
      />
    </div>
  );
}
