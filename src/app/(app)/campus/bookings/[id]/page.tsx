// Owner: Chen Yan · Design: screen 32 "My booking"
import Link from "next/link";
import { notFound } from "next/navigation";

import { getMyBooking } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Tag } from "~/shared/ui";

import { CancelBooking } from "./_components/CancelBooking";
import { QrCode } from "./_components/QrCode";

import { getT } from "~/shared/i18n/server";
type Props = { params: Promise<{ id: string }> };

export default async function CampusBookingDetailPage({ params }: Props) {
  const t = await getT();

  const { id } = await params;
  const booking = await getMyBooking(id);
  if (!booking) notFound();

  const rows = [
    { label: t("Booked"), value: booking.bookedAt },
    ...(booking.bookAgainFrom
      ? [{ label: t("Book again from"), value: booking.bookAgainFrom }]
      : []),
  ];

  return (
    // Fills the screen so the button sits at the bottom, just above the nav (screen 32)
    <div className="flex min-h-[calc(100dvh-var(--page-chrome))] flex-col">
      <PageHeader
        title={t("My booking")}
        backHref="/campus"
        right={
          booking.isActive ? undefined : (
            <Tag colour={booking.tag.colour}>{t(booking.tag.label)}</Tag>
          )
        }
      />

      <div className="space-y-3">
        <section className="rounded-card border-rule overflow-hidden border">
          <div
            className={`p-4 ${booking.isActive ? "bg-blue text-white" : "bg-soft text-muted"}`}
          >
            <h2 className="text-card-title font-extrabold">{booking.title}</h2>
            <p
              className={`text-caption ${booking.isActive ? "text-white/80" : ""}`}
            >
              {booking.date}
            </p>
          </div>
          <div className="border-blue-rule flex items-center gap-4 border-t-2 border-dashed p-4">
            {booking.isActive ? (
              <>
                <QrCode
                  value={booking.ref}
                  className="text-ink size-28 shrink-0"
                />
                <p className="text-caption text-muted">
                  {t("Show at the court counter with your student ID")}
                </p>
              </>
            ) : (
              <p className="text-caption text-muted">
                {booking.tag.label === "Cancelled"
                  ? t("This booking was cancelled, so there's no pass to show.")
                  : t("This booking has ended.")}
              </p>
            )}
          </div>
        </section>

        <dl className="divide-rule rounded-card border-rule divide-y border">
          {rows.map((r) => (
            <div
              key={r.label}
              className="text-caption flex items-center justify-between gap-3 px-4 py-3"
            >
              <dt className="text-muted">{r.label}</dt>
              <dd className="font-bold">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-auto pt-4">
        {booking.canCancel ? (
          <CancelBooking id={booking.id} title={booking.title} />
        ) : (
          !booking.isActive && (
            <Link
              href={`/campus/booking${booking.sport ? `?sport=${booking.sport.slug}` : ""}`}
              className="rounded-button bg-blue text-meta flex h-12 items-center justify-center font-bold text-white"
            >
              {t("Book another court")}
            </Link>
          )
        )}
      </div>
    </div>
  );
}
