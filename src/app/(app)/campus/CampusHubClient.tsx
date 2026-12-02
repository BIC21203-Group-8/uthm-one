"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  type BookingStatus,
  type CampusState,
  DEFAULT_CAMPUS_STATE,
  DEFAULT_HONDA_STICKER,
  FEATURED_SPORTS,
  readCampusState,
  subscribeCampusState,
} from "./campusStore";

function getStatusBadgeStyle(status: BookingStatus) {
  if (status === "Now") {
    return "bg-[#1D7444]/12 text-[#1D7444]";
  }
  if (status === "Cancelled") {
    return "bg-[#CC2233]/12 text-[#CC2233]";
  }
  return "bg-[#F2F4F8] text-[#123886]";
}

function getStickerBadgeStyle(statusLabel: string) {
  if (statusLabel.toLowerCase().includes("ready")) {
    return "bg-[#1D7444]/14 text-[#166534]";
  }
  return "bg-[#F59E0B]/16 text-[#B45309]";
}

export function CampusHubClient() {
  const [state, setState] = useState<CampusState>(DEFAULT_CAMPUS_STATE);

  useEffect(() => {
    setState(readCampusState());
    return subscribeCampusState((next) => setState(next));
  }, []);

  const activeBookings = state.bookings.filter((b) => b.status !== "Cancelled");
  const stickerList =
    Array.isArray(state.stickers) && state.stickers.length > 0
      ? state.stickers
      : [state.sticker ?? DEFAULT_HONDA_STICKER];

  return (
    <div className="mx-auto w-full max-w-[430px] space-y-6 px-4 pt-3 pb-24 text-[#0F1A2E]">
      <section aria-labelledby="your-bookings-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="your-bookings-heading"
            className="text-[20px] font-extrabold tracking-tight text-[#0F1A2E]"
          >
            Your bookings
          </h2>
          <Link
            href="/campus/booking"
            className="text-[14px] font-semibold text-[#123886] hover:underline"
          >
            All
          </Link>
        </div>

        {activeBookings.length === 0 ? (
          <div className="rounded-[14px] border border-[#E5E8EE] bg-white p-5 text-center">
            <p className="text-[15px] font-bold text-[#0F1A2E]">No bookings</p>
            <p className="mt-1 text-[13px] text-[#5C667A]">
              Pick a sport below to reserve a campus court slot.
            </p>
            <Link
              href="/campus/booking"
              className="mt-3 inline-block rounded-[10px] bg-[#123886] px-4 py-2 text-[13px] font-bold text-white"
            >
              Book a court
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E8EE] overflow-hidden rounded-[14px] border border-[#E5E8EE] bg-white">
            {activeBookings.map((booking) => {
              const label = `${booking.sport} · ${booking.court}`;
              return (
                <Link
                  key={booking.id}
                  href={`/campus/bookings/${booking.id}`}
                  className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-[#F2F4F8]/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F2F4F8] text-xs font-extrabold text-[#123886]">
                      {booking.sport.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[16px] font-bold text-[#0F1A2E]">
                        {label}
                      </p>
                      <p className="truncate text-[13px] text-[#5C667A]">
                        {booking.schedule}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-[5px] px-2.5 py-1 text-[12px] font-bold ${getStatusBadgeStyle(
                      booking.status
                    )}`}
                  >
                    {booking.status}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="book-court-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="book-court-heading"
            className="text-[20px] font-extrabold tracking-tight text-[#0F1A2E]"
          >
            Book a court
          </h2>
          <Link
            href="/campus/booking"
            className="text-[14px] font-semibold text-[#123886] hover:underline"
          >
            All 16 sports
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {FEATURED_SPORTS.map((sport) => (
            <Link
              key={sport.name}
              href={`/campus/booking?sport=${sport.slug}`}
              className="flex flex-col justify-between gap-3 rounded-[14px] border border-[#E5E8EE] bg-white p-4 transition-colors hover:border-[#123886]/40 hover:bg-[#F2F4F8]/40"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#F2F4F8] text-xs font-extrabold text-[#123886]">
                {sport.code}
              </div>
              <div>
                <p className="text-[16px] font-bold text-[#0F1A2E]">
                  {sport.name}
                </p>
                <p className="mt-0.5 text-[13px] text-[#5C667A]">
                  {sport.availability}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="vehicle-sticker-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="vehicle-sticker-heading"
            className="text-[20px] font-extrabold tracking-tight text-[#0F1A2E]"
          >
            Vehicle sticker
          </h2>
          <Link
            href="/campus/sticker/new"
            className="text-[14px] font-semibold text-[#123886] hover:underline"
          >
            + New application
          </Link>
        </div>

        <div className="space-y-2.5">
          {stickerList.map((item, idx) => (
            <Link
              key={item.id || `${item.plate}-${idx}`}
              href={`/campus/sticker?id=${encodeURIComponent(item.id || `${idx}`)}`}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E5E8EE] bg-white p-4 transition-colors hover:bg-[#F2F4F8]/60"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F2F4F8] text-xs font-extrabold text-[#123886]">
                  {item.vehicleType === "Car" ? "CAR" : "MOTO"}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[16px] font-bold text-[#0F1A2E]">
                    {item.plate || item.plateNumber}
                  </p>
                  <p className="truncate text-[13px] text-[#5C667A]">
                    {item.model}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`rounded-[5px] px-2.5 py-1 text-[12px] font-bold ${getStickerBadgeStyle(
                    item.statusLabel
                  )}`}
                >
                  {item.statusLabel}
                </span>
                <span className="text-base font-semibold text-[#5C667A]">›</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}