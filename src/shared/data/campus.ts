// Campus (Chen Yan): court bookings (screens 30–32) and vehicle stickers (33–34).
//
// Courts: every sport has a few courts, bookable in one-hour slots from 8 AM to 10 PM, Monday to
// Thursday, at least 2 days ahead. Fridays are kept for co-curricular classes. Other students'
// bookings are simulated (the demo has one student), plus every real booking in the database.
//
// A booking's `facility` is "<sport> · <court>", e.g. "Volleyball · Court B". Notifications read it too.

import { db } from "~/server/db";
import {
  daysFromToday,
  formatDate,
  formatDateTime,
  formatTime,
} from "~/shared/dates";
import { getCurrentStudent } from "./student";

import { getT } from "~/shared/i18n/server";
import { facilityLabel, type Translator } from "~/shared/i18n/translate";
// ── Sports and courts ───────────────────────────────────────────────────────────────────

export type Sport = { slug: string; name: string; courts: string[] };

const numbered = (prefix: string, n: number) =>
  Array.from({ length: n }, (_, i) => `${prefix} ${i + 1}`);
const lettered = (prefix: string, n: number) =>
  Array.from(
    { length: n },
    (_, i) => `${prefix} ${String.fromCharCode(65 + i)}`,
  );

// The first six are the ones on the Campus page (screen 30).
export const SPORTS: Sport[] = [
  { slug: "badminton", name: "Badminton", courts: numbered("Court", 4) },
  { slug: "volleyball", name: "Volleyball", courts: lettered("Court", 4) },
  { slug: "futsal", name: "Futsal", courts: numbered("Court", 2) },
  { slug: "basketball", name: "Basketball", courts: numbered("Court", 2) },
  { slug: "tennis", name: "Tennis", courts: numbered("Court", 4) },
  { slug: "ping-pong", name: "Ping pong", courts: numbered("Table", 4) },
  { slug: "squash", name: "Squash", courts: numbered("Court", 3) },
  { slug: "netball", name: "Netball", courts: numbered("Court", 2) },
  { slug: "sepak-takraw", name: "Sepak takraw", courts: numbered("Court", 2) },
  { slug: "pickleball", name: "Pickleball", courts: numbered("Court", 4) },
  { slug: "handball", name: "Handball", courts: numbered("Court", 1) },
  { slug: "football", name: "Football", courts: numbered("Field", 2) },
  { slug: "hockey", name: "Hockey", courts: numbered("Field", 1) },
  { slug: "rugby", name: "Rugby", courts: numbered("Field", 1) },
  { slug: "softball", name: "Softball", courts: numbered("Field", 1) },
  { slug: "frisbee", name: "Frisbee", courts: numbered("Field", 1) },
];

export const FEATURED_SPORTS = SPORTS.slice(0, 6);

export function getSport(slug: string | undefined): Sport | undefined {
  return SPORTS.find((s) => s.slug === slug);
}

const FIRST_HOUR = 8; // first slot 8–9 AM
const LAST_HOUR = 21; // last slot 9–10 PM
const DAYS_AHEAD = 2; // "Book at least 2 days ahead" (screen 30b)
const WEEKS_AHEAD = 3; // how far the week arrows go
const COCURRICULAR_WEEKDAY = 5; // Friday

// ── Days and slots, always in Malaysia time ─────────────────────────────────────────────
// A day is passed around as "2026-12-02". getUTC* on dayStart() gives that day's own fields.

const MALAYSIA = 8 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const isoDayFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kuala_Lumpur",
});

const isoDay = (d: Date) => isoDayFmt.format(d);
const dayStart = (iso: string) => new Date(`${iso}T00:00:00Z`);
const addDays = (iso: string, n: number) =>
  new Date(dayStart(iso).getTime() + n * DAY).toISOString().slice(0, 10);
const weekday = (iso: string) => dayStart(iso).getUTCDay(); // 0 Sun … 6 Sat
const mondayOf = (iso: string) => addDays(iso, -((weekday(iso) + 6) % 7));

// When a slot starts, as a real Date.
function slotStart(iso: string, hour: number): Date {
  return new Date(dayStart(iso).getTime() + hour * 60 * 60 * 1000 - MALAYSIA);
}

function myHour(d: Date): number {
  return new Date(d.getTime() + MALAYSIA).getUTCHours();
}

// "8 AM", "9", "12 PM", "1": the hour column of screen 31.
function hourLabel(hour: number): string {
  if (hour === FIRST_HOUR) return `${hour} AM`;
  if (hour === 12) return "12 PM";
  return String(hour > 12 ? hour - 12 : hour);
}

// "5 PM"
function shortHour(hour: number): string {
  return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
}

// "5:00–6:00 PM", or "11:00 AM–12:00 PM" when it crosses noon.
export function timeRange(start: Date, end: Date): string {
  const a = formatTime(start);
  const b = formatTime(end);
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
}

// Is this day open for booking at all?
function bookableDay(iso: string, today: string): boolean {
  const days = Math.round(
    (dayStart(iso).getTime() - dayStart(today).getTime()) / DAY,
  );
  const wd = weekday(iso);
  return days >= DAYS_AHEAD && wd >= 1 && wd <= 4;
}

// ── Who else has booked: simulated, the same on every load ─────────────────────────────

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Mix the bits so texts that differ only at the end still land far apart
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296; // 0 to 1
}

// Evenings, after classes, are busiest.
function demand(hour: number): number {
  if (hour >= 18) return 0.55;
  if (hour >= 15) return 0.4;
  return 0.1;
}

function takenByOthers(
  sport: Sport,
  iso: string,
  hour: number,
  court: string,
): boolean {
  return hash(`${sport.slug}|${iso}|${hour}|${court}`) < demand(hour);
}

// Real bookings for this sport in a date range, as a set of "iso|hour|court".
async function bookedSlots(
  sport: Sport,
  from: Date,
  to: Date,
): Promise<Set<string>> {
  const rows = await db.booking.findMany({
    where: {
      facility: { startsWith: `${sport.name} · ` },
      status: { in: ["pending", "approved"] },
      startsAt: { gte: from, lt: to },
    },
    select: { facility: true, startsAt: true },
  });
  return new Set(
    rows.map(
      (r) =>
        `${isoDay(r.startsAt)}|${myHour(r.startsAt)}|${r.facility.split(" · ")[1]}`,
    ),
  );
}

function freeCourts(
  sport: Sport,
  courts: string[],
  iso: string,
  hour: number,
  booked: Set<string>,
): string[] {
  return courts.filter(
    (c) =>
      !takenByOthers(sport, iso, hour, c) && !booked.has(`${iso}|${hour}|${c}`),
  );
}

// ── Screen 31: one week of slots ───────────────────────────────────────────────────────

export type SlotCell =
  | { kind: "closed" } // under 2 days ahead, or already past
  | { kind: "cocurricular" }
  | { kind: "booked" } // no court free
  | { kind: "free"; free: number; total: number; startsAt: string };

export type CourtWeek = {
  sport: Sport;
  court: string | null; // null = any court
  week: string; // the Monday, "2026-11-30"
  weekLabel: string; // "30 Nov – 4 Dec"
  weekNote: string; // "This week"
  prevWeek: string | null;
  nextWeek: string | null;
  days: { iso: string; weekday: string; date: number; label: string }[];
  rows: { hour: number; label: string; time: string; cells: SlotCell[] }[];
};

const weekdayShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// The week to open on: the one with the first day that can be booked.
function firstBookableWeek(today: string): string {
  let iso = today;
  while (!bookableDay(iso, today)) iso = addDays(iso, 1);
  return mondayOf(iso);
}

export async function getCourtWeek(
  sportSlug: string | undefined,
  courtName: string | undefined,
  weekParam: string | undefined,
): Promise<CourtWeek> {
  const t = await getT();
  const sport = getSport(sportSlug) ?? SPORTS[1]!;
  const court =
    courtName && sport.courts.includes(courtName) ? courtName : null;
  const courts = court ? [court] : sport.courts;

  const today = isoDay(new Date());
  const thisWeek = mondayOf(today);
  const firstWeek = firstBookableWeek(today);
  const lastWeek = addDays(thisWeek, 7 * WEEKS_AHEAD);
  const asked =
    weekParam && /^\d{4}-\d{2}-\d{2}$/.test(weekParam)
      ? mondayOf(weekParam)
      : firstWeek;
  const week =
    asked < thisWeek ? thisWeek : asked > lastWeek ? lastWeek : asked;

  const isoDays = [0, 1, 2, 3, 4].map((n) => addDays(week, n));
  const booked = await bookedSlots(
    sport,
    slotStart(week, 0),
    slotStart(addDays(week, 5), 0),
  );

  const rows: CourtWeek["rows"] = [];
  for (let hour = FIRST_HOUR; hour <= LAST_HOUR; hour++) {
    const cells: SlotCell[] = isoDays.map((iso) => {
      if (weekday(iso) === COCURRICULAR_WEEKDAY)
        return { kind: "cocurricular" };
      if (!bookableDay(iso, today)) return { kind: "closed" };
      const free = freeCourts(sport, courts, iso, hour, booked).length;
      if (free === 0) return { kind: "booked" };
      return {
        kind: "free",
        free,
        total: courts.length,
        startsAt: slotStart(iso, hour).toISOString(),
      };
    });
    const time = t.date(
      timeRange(slotStart(week, hour), slotStart(week, hour + 1)),
    );
    rows.push({ hour, label: hourLabel(hour), time, cells });
  }

  const first = dayStart(isoDays[0]!);
  const last = dayStart(isoDays[4]!);
  const month = (d: Date) =>
    d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  const weeksAway = Math.round(
    (dayStart(week).getTime() - dayStart(thisWeek).getTime()) / (7 * DAY),
  );

  return {
    sport,
    court,
    week,
    weekLabel: t.date(
      first.getUTCMonth() === last.getUTCMonth()
        ? `${first.getUTCDate()} – ${last.getUTCDate()} ${month(last)}`
        : `${first.getUTCDate()} ${month(first)} – ${last.getUTCDate()} ${month(last)}`,
    ),
    weekNote:
      weeksAway === 0
        ? t("This week")
        : weeksAway === 1
          ? t("Next week")
          : t("In {weeks} weeks", { weeks: weeksAway }),
    prevWeek: week > thisWeek ? addDays(week, -7) : null,
    nextWeek: week < lastWeek ? addDays(week, 7) : null,
    days: isoDays.map((iso) => ({
      iso,
      weekday: t.date(weekdayShort[weekday(iso)]!),
      date: dayStart(iso).getUTCDate(),
      label: t.date(formatDate(slotStart(iso, 12), true)),
    })),
    rows,
  };
}

// ── Screen 30: "Free Tue 5 PM" on each sport card ───────────────────────────────────────
// The next free evening slot (from 5 PM, after classes), when most students want to play.

export async function getNextFreeSlots(
  sports: Sport[],
): Promise<Record<string, string>> {
  const t = await getT();
  const today = isoDay(new Date());
  const end = addDays(today, 7 * (WEEKS_AHEAD + 1));
  const result: Record<string, string> = {};

  // Look up every sport's bookings at once rather than one sport after another.
  const bookedPerSport = await Promise.all(
    sports.map((sport) => bookedSlots(sport, new Date(), slotStart(end, 0))),
  );

  for (const [i, sport] of sports.entries()) {
    const booked = bookedPerSport[i]!;
    result[sport.slug] = t("Fully booked");
    search: for (let iso = today; iso < end; iso = addDays(iso, 1)) {
      if (!bookableDay(iso, today)) continue;
      for (let hour = 17; hour <= LAST_HOUR; hour++) {
        if (freeCourts(sport, sport.courts, iso, hour, booked).length > 0) {
          const days = Math.round(
            (dayStart(iso).getTime() - dayStart(today).getTime()) / DAY,
          );
          const day =
            days < 7
              ? weekdayShort[weekday(iso)]
              : formatDate(slotStart(iso, 12));
          result[sport.slug] = t("Free {day} {hour}", {
            day: t.date(day ?? ""),
            hour: t.date(shortHour(hour)),
          });
          break search;
        }
      }
    }
  }
  return result;
}

// ── Bookings ───────────────────────────────────────────────────────────────────────────

type Tag = {
  label: string;
  colour: "blue" | "green" | "amber" | "red" | "grey";
};

export type MyBooking = {
  id: string;
  sport: Sport | undefined;
  title: string; // "Volleyball · Court B"
  when: string; // "Today · 2:00–3:00 PM"
  tag: Tag;
};

export type MyBookingDetail = MyBooking & {
  date: string; // "Wed 2 Dec 2026 · 5:00–6:00 PM"
  ref: string; // what the QR code holds
  bookedAt: string; // "Sun 29 Nov, 9:41 AM"
  bookAgainFrom: string | null; // "Wed 2 Dec, 6:00 PM"
  canCancel: boolean;
  isActive: boolean;
};

type BookingRow = {
  id: string;
  facility: string;
  startsAt: Date;
  endsAt: Date;
  status: string;
};

function bookingTag(b: BookingRow, now: Date): Tag {
  if (b.status === "cancelled") return { label: "Cancelled", colour: "grey" };
  if (b.status === "rejected") return { label: "Rejected", colour: "red" };
  if (b.endsAt <= now) return { label: "Done", colour: "grey" };
  if (b.startsAt <= now) return { label: "Now", colour: "green" };
  if (b.status === "pending") return { label: "Pending", colour: "amber" };
  return { label: "Upcoming", colour: "blue" };
}

function isActive(b: BookingRow, now: Date): boolean {
  return (b.status === "approved" || b.status === "pending") && b.endsAt > now;
}

function toMyBooking(b: BookingRow, now: Date, t: Translator): MyBooking {
  const days = daysFromToday(b.startsAt, now);
  const day =
    days === 0
      ? t("Today")
      : days === 1
        ? t("Tomorrow")
        : t.date(formatDate(b.startsAt, true));
  return {
    id: b.id,
    sport: SPORTS.find((s) => b.facility.startsWith(`${s.name} · `)),
    title: facilityLabel(b.facility, t),
    when: `${day} · ${t.date(timeRange(b.startsAt, b.endsAt))}`,
    tag: bookingTag(b, now),
  };
}

// Screen 30. Upcoming and ongoing only, unless `all` (then also past and cancelled, newest first).
export async function getMyBookings(all = false): Promise<MyBooking[]> {
  const t = await getT();
  const student = await getCurrentStudent();
  const now = new Date();
  const rows = await db.booking.findMany({
    where: all
      ? { studentId: student.id }
      : {
          studentId: student.id,
          status: { in: ["pending", "approved"] },
          endsAt: { gt: now },
        },
    orderBy: { startsAt: all ? "desc" : "asc" },
  });
  return rows.map((b) => toMyBooking(b, now, t));
}

// Screen 32. Only the student's own booking.
export async function getMyBooking(
  id: string,
): Promise<MyBookingDetail | null> {
  const student = await getCurrentStudent();
  const b = await db.booking.findFirst({
    where: { id, studentId: student.id },
  });
  if (!b) return null;

  const t = await getT();
  const now = new Date();
  const year = new Date(b.startsAt.getTime() + MALAYSIA).getUTCFullYear();
  const active = isActive(b, now);
  return {
    ...toMyBooking(b, now, t),
    date: t.date(
      `${formatDate(b.startsAt, true)} ${year} · ${timeRange(b.startsAt, b.endsAt)}`,
    ),
    ref: `UTHM-BOOKING-${b.id}`,
    bookedAt: formatDateTime(b.createdAt),
    // One booking per sport at a time: the next one can start when this one ends.
    bookAgainFrom: active ? formatDateTime(b.endsAt) : null,
    canCancel: active && b.startsAt > now,
    isActive: active,
  };
}

export type BookResult =
  { ok: true; id: string } | { ok: false; message: string };

// Screen 31 "Book". Re-checks everything: the slot may have gone since the page loaded (31b).
export async function bookCourt(input: {
  sport: string;
  court: string | null;
  startsAt: Date;
}): Promise<BookResult> {
  const t = await getT();

  const student = await getCurrentStudent();
  const sport = getSport(input.sport);
  if (!sport) return { ok: false, message: t("Pick a sport.") };
  if (input.court && !sport.courts.includes(input.court))
    return { ok: false, message: t("Pick a court.") };

  const now = new Date();
  const today = isoDay(now);
  const iso = isoDay(input.startsAt);
  const hour = myHour(input.startsAt);
  const start = slotStart(iso, hour);
  if (
    start.getTime() !== input.startsAt.getTime() ||
    hour < FIRST_HOUR ||
    hour > LAST_HOUR
  )
    return { ok: false, message: t("Pick a time from the grid.") };
  if (weekday(iso) === COCURRICULAR_WEEKDAY)
    return {
      ok: false,
      message: t("Fridays are kept for co-curricular classes."),
    };
  if (!bookableDay(iso, today))
    return { ok: false, message: t("Book at least 2 days ahead.") };

  const end = slotStart(iso, hour + 1);
  const mine = await db.booking.findMany({
    where: {
      studentId: student.id,
      status: { in: ["pending", "approved"] },
      endsAt: { gt: now },
    },
  });
  const sameSport = mine.find((b) => b.facility.startsWith(`${sport.name} · `));
  if (sameSport)
    return {
      ok: false,
      message: t("You already have {facility}. Book again from {v1}.", {
        facility: facilityLabel(sameSport.facility, t),
        v1: t.date(formatDateTime(sameSport.endsAt)),
      }),
    };
  const clash = mine.find((b) => b.startsAt < end && b.endsAt > start);
  if (clash)
    return {
      ok: false,
      message: t("You have {facility} at that time.", {
        facility: facilityLabel(clash.facility, t),
      }),
    };

  const booked = await bookedSlots(sport, start, end);
  const free = freeCourts(
    sport,
    input.court ? [input.court] : sport.courts,
    iso,
    hour,
    booked,
  );
  if (free.length === 0) {
    const slotName = `${weekdayShort[weekday(iso)]} ${shortHour(hour)}`;
    let next = "Pick another time.";
    if (hour < LAST_HOUR) {
      const later = await bookedSlots(sport, end, slotStart(iso, hour + 2));
      const n = freeCourts(
        sport,
        input.court ? [input.court] : sport.courts,
        iso,
        hour + 1,
        later,
      ).length;
      if (n > 0)
        next = `${shortHour(hour + 1)} still has ${n} ${n === 1 ? "court" : "courts"}.`;
    }
    return {
      ok: false,
      message: t("{slotName} was just booked. {next}", { slotName, next }),
    };
  }

  const booking = await db.booking.create({
    data: {
      studentId: student.id,
      facility: `${sport.name} · ${free[0]}`,
      startsAt: start,
      endsAt: end,
      status: "approved",
    },
  });
  return { ok: true, id: booking.id };
}

// Only the student's own, and only before it starts.
export async function cancelMyBooking(id: string): Promise<void> {
  const student = await getCurrentStudent();
  await db.booking.updateMany({
    where: {
      id,
      studentId: student.id,
      status: { in: ["pending", "approved"] },
      startsAt: { gt: new Date() },
    },
    data: { status: "cancelled" },
  });
}

// ── Vehicle stickers ─────────────────────────────────────────────────────────────────────

const STICKER_TAGS: Record<string, Tag> = {
  pending: { label: "Under review", colour: "amber" },
  approved: { label: "Ready to collect", colour: "green" },
  rejected: { label: "Rejected", colour: "red" },
};

export type MySticker = {
  id: string;
  plateNo: string;
  model: string;
  kind: "car" | "motorcycle";
  tag: Tag;
};

export type StickerStep = {
  title: string;
  text?: string;
  date?: string;
  state: "done" | "todo" | "failed";
};

export type MyStickerDetail = MySticker & {
  session: string; // "SESSION 2026/2027 · CAR"
  validity: string; // "Valid until 31 Aug 2027"
  facts: { label: string; value: string }[];
  steps: StickerStep[];
};

type StickerRow = Awaited<
  ReturnType<typeof db.vehicleApplication.findFirstOrThrow>
>;

function toMySticker(v: StickerRow): MySticker {
  return {
    id: v.id,
    plateNo: v.plateNo,
    model: v.model,
    kind: v.kind === "motorcycle" ? "motorcycle" : "car",
    tag: STICKER_TAGS[v.status] ?? STICKER_TAGS.pending!,
  };
}

// A sticker lasts one academic session, September to the end of August.
function sessionOf(d: Date): { label: string; endYear: number } {
  const my = new Date(d.getTime() + MALAYSIA);
  const start =
    my.getUTCMonth() >= 8 ? my.getUTCFullYear() : my.getUTCFullYear() - 1;
  return { label: `${start}/${start + 1}`, endYear: start + 1 };
}

export function formatDateWithYear(d: Date): string {
  return `${formatDate(d)} ${new Date(d.getTime() + MALAYSIA).getUTCFullYear()}`;
}

// Screen 30, newest first.
export async function getMyStickers(): Promise<MySticker[]> {
  const student = await getCurrentStudent();
  const rows = await db.vehicleApplication.findMany({
    where: { studentId: student.id },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toMySticker);
}

// Screen 33. The given application, or the newest one.
export async function getMySticker(
  id?: string,
): Promise<MyStickerDetail | null> {
  const t = await getT();

  const student = await getCurrentStudent();
  const v = await db.vehicleApplication.findFirst({
    where: { studentId: student.id, ...(id ? { id } : {}) },
    orderBy: { createdAt: "desc" },
  });
  if (!v) return null;

  const session = sessionOf(v.createdAt);
  const steps: StickerStep[] = [
    {
      title: t("Application sent"),
      date: t.date(formatDate(v.createdAt)),
      state: "done",
    },
    v.status === "rejected"
      ? {
          title: t("Documents not accepted"),
          text: t(
            "Send a new application with clear copies of your documents.",
          ),
          date: v.verifiedAt ? t.date(formatDate(v.verifiedAt)) : undefined,
          state: "failed",
        }
      : v.verifiedAt
        ? {
            title: t("Documents verified"),
            text: t("Licence, road tax and grant checked"),
            date: t.date(formatDate(v.verifiedAt)),
            state: "done",
          }
        : {
            title: t("Documents verified"),
            text: t(
              "The Security office checks your licence, road tax and grant, usually within 3 working days.",
            ),
            state: "todo",
          },
    {
      title: t("Ready for collection"),
      text: t("Security office, 8:00 AM to 5:00 PM. Bring your student ID."),
      date: v.readyAt ? t.date(formatDate(v.readyAt)) : undefined,
      state: v.readyAt ? "done" : "todo",
    },
  ];

  return {
    ...toMySticker(v),
    session: `Session ${session.label} · ${v.kind === "motorcycle" ? "Motorcycle" : "Car"}`,
    validity:
      v.status === "rejected"
        ? "Not issued"
        : `Valid until 31 Aug ${session.endYear}${v.status === "approved" ? "" : " once approved"}`,
    facts: [
      { label: t("Model"), value: v.model },
      { label: t("Colour"), value: v.colour },
      { label: t("Owner"), value: t(v.owner) },
      {
        label: t("Road tax expiry"),
        value: t.date(formatDateWithYear(v.roadTaxExpiry)),
      },
    ],
    steps,
  };
}

// Does the student already have a live application for this plate (not rejected)?
export async function hasStickerFor(plateNo: string): Promise<boolean> {
  const student = await getCurrentStudent();
  const count = await db.vehicleApplication.count({
    where: {
      studentId: student.id,
      plateNo,
      status: { in: ["pending", "approved"] },
    },
  });
  return count > 0;
}

// Screen 34. The action checks the fields first.
export async function applyForSticker(input: {
  kind: "car" | "motorcycle";
  plateNo: string;
  model: string;
  colour: string;
  owner: string;
  roadTaxExpiry: Date;
  licenceFile: string;
  roadTaxFile: string;
  grantFile: string;
}): Promise<string> {
  const student = await getCurrentStudent();
  const row = await db.vehicleApplication.create({
    data: { ...input, studentId: student.id, status: "pending" },
  });
  return row.id;
}
