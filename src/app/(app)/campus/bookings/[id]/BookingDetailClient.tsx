"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  type BookingStatus,
  type CampusBooking,
  type CampusState,
  cancelCampusBooking,
  DEFAULT_CAMPUS_STATE,
  readCampusState,
  subscribeCampusState,
} from "../../campusStore";

function QrPassMark({ seed }: { seed: string }) {
  // 21x21 QR-style matrix with solid 7x7 corner finder eyes and balanced data modules
  const size = 21;
  const cells: boolean[] = [];

  const finderCorners: { top: number; left: number }[] = [
    { top: 0, left: 0 },
    { top: 0, left: size - 7 },
    { top: size - 7, left: 0 },
  ];

  function getFinderEyeValue(r: number, c: number): boolean | null {
    for (const corner of finderCorners) {
      if (
        r >= corner.top &&
        r < corner.top + 7 &&
        c >= corner.left &&
        c < corner.left + 7
      ) {
        const dr = r - corner.top;
        const dc = c - corner.left;
        const isOuterFrame = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isCenterCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        return isOuterFrame || isCenterCore;
      }
    }
    return null;
  }

  function isQuietSeparator(r: number, c: number): boolean {
    const nearTopLeft = r <= 7 && c <= 7;
    const nearTopRight = r <= 7 && c >= size - 8;
    const nearBottomLeft = r >= size - 8 && c <= 7;
    return nearTopLeft || nearTopRight || nearBottomLeft;
  }

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const finderVal = getFinderEyeValue(r, c);
      if (finderVal !== null) {
        cells.push(finderVal);
      } else if (isQuietSeparator(r, c)) {
        cells.push(false);
      } else {
        const mix =
          (hash ^ Math.imul(r + 1, 374761393) ^ Math.imul(c + 1, 668265263)) >>>
          0;
        const val = ((mix % 1000) + ((r * 7 + c * 13) % 19)) % 100;
        cells.push(val < 46);
      }
    }
  }

  return (
    <div
      aria-label="Booking QR pass"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      className="grid h-[116px] w-[116px] shrink-0 gap-0 rounded-[12px] border border-[#E5E8EE] bg-white p-2.5 shadow-2xs"
    >
      {cells.map((filled, idx) => (
        <span
          key={idx}
          className={`block h-full w-full ${
            filled ? "bg-[#0F1A2E]" : "bg-transparent"
          }`}
        />
      ))}
    </div>
  );
}

function getStatusPillClasses(status: BookingStatus) {
  if (status === "Now") {
    return "bg-[#E6F4EC] text-[#1D7444]";
  }
  if (status === "Cancelled") {
    return "bg-[#FDF1F2] text-[#CC2233]";
  }
  return "bg-[#EEF3FC] text-[#123886]";
}

function getBookAgainText(schedule: string): string {
  const parts = schedule.split("·");
  const rawDay = parts[0]?.trim() || "Wed 2 Dec";
  const rawTime = parts[1]?.trim();

  if (rawTime) {
    const enDashEnd = rawTime.split("–")[1]?.trim();
    const hyphenEnd = rawTime.split("-")[1]?.trim();
    const endTime = enDashEnd || hyphenEnd;
    if (endTime) {
      return `${rawDay}, ${endTime}`;
    }
  }
  return "Wed 2 Dec, 6:00 PM";
}

export function BookingDetailClient({ bookingId }: { bookingId: string }) {
  const [state, setState] = useState<CampusState>(DEFAULT_CAMPUS_STATE);
  const [confirmCancel, setConfirmCancel] = useState<boolean>(false);

  useEffect(() => {
    setState(readCampusState());
    return subscribeCampusState((next) => setState(next));
  }, []);

  const booking: CampusBooking | undefined = state.bookings.find(
    (item) => item.id === bookingId
  );

  function handleCancelBooking() {
    if (!booking) return;
    cancelCampusBooking(booking.id);
    setConfirmCancel(false);
  }

  return (
    <div className="mx-auto w-full max-w-[430px] space-y-3.5 bg-white px-4 pt-3.5 pb-24 text-[#0F1A2E]">
      {/* Top Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/campus"
            aria-label="Back to Campus"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F4F8] text-[18px] font-bold text-[#0F1A2E]"
          >
            ←
          </Link>
          <h1 className="text-[20px] font-extrabold tracking-tight text-[#0F1A2E]">
            My booking
          </h1>
        </div>

        {booking && (
          <span
            className={`rounded-[6px] px-2.5 py-1 text-[12px] font-bold ${getStatusPillClasses(
              booking.status
            )}`}
          >
            {booking.status}
          </span>
        )}
      </header>

      {!booking ? (
        <div className="space-y-3 rounded-[14px] border border-[#E5E8EE] bg-white p-5 text-center">
          <p className="text-[16px] font-bold text-[#0F1A2E]">
            Booking not found
          </p>
          <p className="text-[13px] text-[#5C667A]">
            This booking could not be found in your current session.
          </p>
          <Link
            href="/campus"
            className="mt-2 inline-block rounded-[10px] bg-[#123886] px-4 py-2 text-[13px] font-bold text-white"
          >
            Back to Campus
          </Link>
        </div>
      ) : (
        <>
          {/* Cancelled Notice Banner */}
          {booking.status === "Cancelled" && (
            <div className="rounded-[12px] border border-[#F3C6CB] bg-[#FDF1F2] px-3.5 py-2.5 text-[12px] text-[#A61B29]">
              <p className="font-extrabold">This booking has been cancelled</p>
              <p className="mt-0.5 text-[#A61B29]/85">
                Pass {booking.code} is no longer active. You can reserve another
                slot anytime.
              </p>
            </div>
          )}

          {/* Ticket Card + QR Pass */}
          <section className="overflow-hidden rounded-[16px] border border-[#E5E8EE] bg-white shadow-xs">
            <div
              className={`px-4 py-3 text-white ${
                booking.status === "Cancelled" ? "bg-[#5C667A]" : "bg-[#123886]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[16px] font-extrabold">
                  {booking.sport} · {booking.court}
                </p>
                <span className="text-[11px] font-semibold text-white/85">
                  {booking.code}
                </span>
              </div>
              <p className="mt-0.5 text-[12px] text-white/85">
                {booking.schedule}
              </p>
            </div>

            <div className="flex items-center gap-4 px-4 py-4">
              <QrPassMark seed={`${booking.id}-${booking.code}`} />
              <div className="space-y-1.5">
                <p className="text-[13px] leading-snug text-[#5C667A]">
                  {booking.status === "Cancelled"
                    ? "QR pass deactivated because this slot was cancelled."
                    : "Show at the court counter with your student ID"}
                </p>
                <p className="text-[12px] font-bold text-[#0F1A2E]">
                  Ref: {booking.code}
                </p>
              </div>
            </div>
          </section>

          {/* Booked & Book Again Rows */}
          <section className="divide-y divide-[#E5E8EE] overflow-hidden rounded-[14px] border border-[#E5E8EE] bg-white text-[13px]">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-[#5C667A]">Booked</span>
              <span className="font-bold text-[#0F1A2E]">
                {booking.bookedAt === "Booked just now"
                  ? "Tue 1 Dec, 1:20 PM"
                  : "Sun 29 Nov, 9:41 AM"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-[#5C667A]">Book again from</span>
              <span className="font-bold text-[#0F1A2E]">
                {getBookAgainText(booking.schedule)}
              </span>
            </div>
          </section>

          {/* Cancel Confirmation or Close Action */}
          {booking.status !== "Cancelled" ? (
            !confirmCancel ? (
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                className="w-full rounded-[12px] border border-[#E5C2C6] bg-white py-2.5 text-[14px] font-bold text-[#CC2233] transition-colors hover:bg-[#FDF1F2]"
              >
                Cancel booking
              </button>
            ) : (
              <div className="space-y-2.5 rounded-[14px] border border-[#E5C2C6] bg-[#FDF1F2] p-3.5">
                <p className="text-[13px] font-bold text-[#A61B29]">
                  Cancel {booking.sport} · {booking.court}?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(false)}
                    className="flex-1 rounded-[10px] border border-[#E5E8EE] bg-white py-2 text-[13px] font-bold text-[#0F1A2E]"
                  >
                    Keep booking
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelBooking}
                    className="flex-1 rounded-[10px] bg-[#CC2233] py-2 text-[13px] font-bold text-white"
                  >
                    Confirm cancel
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="flex gap-2.5 pt-0.5">
              <Link
                href="/campus/booking"
                className="flex-1 rounded-[12px] bg-[#123886] py-2.5 text-center text-[13px] font-bold text-white hover:opacity-95"
              >
                Book another court
              </Link>
              <Link
                href="/campus"
                className="flex-1 rounded-[12px] border border-[#E5E8EE] bg-white py-2.5 text-center text-[13px] font-bold text-[#0F1A2E] hover:bg-[#F2F4F8]"
              >
                Back to Campus
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}