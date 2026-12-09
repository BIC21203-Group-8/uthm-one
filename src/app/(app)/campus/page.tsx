// Owner: Chen Yan · Design: screen 30 "Campus" (30b: no bookings)
import {
  IconCar,
  IconChevronRight,
  IconMotorbike,
  IconPlus,
} from "@tabler/icons-react";
import Link from "next/link";

import {
  FEATURED_SPORTS,
  getMyBookings,
  getMyStickers,
  getNextFreeSlots,
  SPORTS,
} from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { EmptyState, Tag } from "~/shared/ui";

import { IconTile, SportIcon } from "./_components/SportIcon";

import { getT } from "~/shared/i18n/server";
import { facilityLabel } from "~/shared/i18n/translate";
type Props = { searchParams: Promise<{ bookings?: string }> };

function SectionTitle({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <h2 className="text-body font-bold">{title}</h2>
      {children}
    </div>
  );
}

const linkClass = "text-caption text-blue font-bold";

export default async function CampusPage({ searchParams }: Props) {
  const t = await getT();

  const showAll = (await searchParams).bookings === "all";
  const [bookings, stickers, freeSlots] = await Promise.all([
    getMyBookings(showAll),
    getMyStickers(),
    getNextFreeSlots(FEATURED_SPORTS),
  ]);

  return (
    <div data-wide className="space-y-5">
      <PageHeader title={t("Campus")} />

      {/* Desktop: bookings and sticker on the left, courts on the right */}
      <div className="space-y-5 md:grid md:grid-cols-2 md:items-start md:space-y-0 md:gap-x-8 md:gap-y-5">
        <section>
          <SectionTitle title={t("Your bookings")}>
            <Link
              href={showAll ? "/campus" : "/campus?bookings=all"}
              replace
              scroll={false}
              className={linkClass}
            >
              {showAll ? t("Upcoming") : t("All")}
            </Link>
          </SectionTitle>
          {bookings.length === 0 ? (
            <EmptyState
              boxed
              title={t("No bookings")}
              text={t("Pick a sport below. Book at least 2 days ahead.")}
            />
          ) : (
            <ul className="divide-rule rounded-card border-rule divide-y overflow-hidden border">
              {bookings.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/campus/bookings/${b.id}`}
                    className="flex items-center gap-3 p-3"
                  >
                    <IconTile>
                      <SportIcon slug={b.sport?.slug} />
                    </IconTile>
                    <span className="min-w-0 flex-1">
                      <span className="text-meta block truncate font-bold">
                        {b.title}
                      </span>
                      <span className="text-caption text-muted block truncate">
                        {b.when}
                      </span>
                    </span>
                    <Tag colour={b.tag.colour}>{t(b.tag.label)}</Tag>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="md:col-start-2 md:row-span-2 md:row-start-1">
          <SectionTitle title={t("Book a court")}>
            <Link href="/campus/booking" className={linkClass}>
              {t("All")} {SPORTS.length} {t("sports")}
            </Link>
          </SectionTitle>
          <ul className="grid grid-cols-3 gap-2 md:grid-cols-2">
            {FEATURED_SPORTS.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/campus/booking?sport=${s.slug}`}
                  className="rounded-card border-rule flex h-full flex-col gap-3 border p-2.5"
                >
                  <IconTile>
                    <SportIcon slug={s.slug} />
                  </IconTile>
                  <span>
                    <span className="text-meta block font-bold">
                      {facilityLabel(s.name, t)}
                    </span>
                    <span className="text-caption text-muted block whitespace-nowrap">
                      {freeSlots[s.slug]}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionTitle title={t("Vehicle sticker")}>
            <Link
              href="/campus/sticker/new"
              className="rounded-button border-rule text-caption flex h-8 items-center gap-1.5 border px-3 font-bold"
            >
              <IconPlus className="size-4" /> {t("New application")}
            </Link>
          </SectionTitle>
          {stickers.length === 0 ? (
            <EmptyState
              boxed
              title={t("No vehicle sticker")}
              text={t(
                "You need one to park on campus. Apply with your licence, road tax and grant.",
              )}
            />
          ) : (
            <ul className="space-y-2">
              {stickers.map((v) => (
                <li key={v.id}>
                  <Link
                    href={`/campus/sticker?id=${v.id}`}
                    className="rounded-card border-rule flex items-center gap-3 border p-3"
                  >
                    <IconTile>
                      {v.kind === "motorcycle" ? (
                        <IconMotorbike className="size-5" />
                      ) : (
                        <IconCar className="size-5" />
                      )}
                    </IconTile>
                    <span className="min-w-0 flex-1">
                      <span className="text-card-title block font-extrabold tracking-wide">
                        {v.plateNo}
                      </span>
                      <span className="text-caption text-muted block truncate">
                        {v.model}
                      </span>
                    </span>
                    <Tag colour={v.tag.colour}>{t(v.tag.label)}</Tag>
                    <IconChevronRight className="text-muted size-5 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
