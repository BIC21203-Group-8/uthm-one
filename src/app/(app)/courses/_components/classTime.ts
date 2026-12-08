import { formatDate, formatTime } from "~/shared/dates";
import type { Translator } from "~/shared/i18n/translate";
import { venue as keepTogether } from "~/shared/venue";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// The database only stores the start time, so we assume every class is 2 hours.
const CLASS_MINUTES = 120;

// "2:00 PM" → 840 (minutes after midnight)
function toMinutes(time: string): number {
  const [clock = "", half] = time.split(" ");
  const [hour = 0, minute = 0] = clock.split(":").map(Number);
  return ((hour % 12) + (half === "PM" ? 12 : 0)) * 60 + minute;
}

// 960 → "4:00 PM"
function toTime(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = String(minutes % 60).padStart(2, "0");
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}

// Turns a schedule like "Mon 2:00 PM, BK4" into the line shown on a course row.
export function nextClass(schedule: string, t: Translator, now = new Date()) {
  const [when = "", room = ""] = schedule.split(", ");
  const venue = keepTogether(room);
  const [day = "", ...rest] = when.split(" ");
  const time = rest.join(" ");

  const today = formatDate(now, true).split(" ")[0] ?? ""; // Malaysia time
  const nowMinutes = toMinutes(formatTime(now));
  const start = toMinutes(time);
  const end = start + CLASS_MINUTES;

  let daysAway = (DAYS.indexOf(day) - DAYS.indexOf(today) + 7) % 7;
  if (daysAway === 0 && nowMinutes >= end) daysAway = 7; // today's class is over
  const live = daysAway === 0 && nowMinutes >= start;

  const label = live
    ? t("Class now in {venue} · until {time}", {
        venue,
        time: t.date(toTime(end)),
      })
    : daysAway === 0
      ? t("Class today {time} · {venue}", { time: t.date(time), venue })
      : t("Class {day} {time} · {venue}", {
          day: t.date(day),
          time: t.date(time),
          venue,
        });

  // minutesAway is used to sort: the soonest class comes first
  return { label, live, minutesAway: daysAway * 24 * 60 + start - nowMinutes };
}
