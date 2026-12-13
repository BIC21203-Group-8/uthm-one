// Every date and time on screen goes through these, so they look the same on every page.
//
// Why not just date.toLocaleString()? Pages run on the SERVER. On your laptop the server's clock is
// in Malaysia time, but on a hosting server it's usually UTC, so a 2:00 PM class would show as 6:00 AM.
// These functions always use Malaysia time, wherever the code runs.
//
//   formatDate(d)          "22 Jan"
//   formatDate(d, true)    "Fri 22 Jan"
//   formatTime(d)          "9:00 AM"
//   formatDateTime(d)      "Fri 22 Jan, 9:00 AM"
//   timeAgo(d)             "now", "5m", "2h", "Sat", "20 Nov"     (posts, notifications)
//   timeLeft(d)            "38 min", "9h", "1d 9h", "22d"         (quizzes, assignments)
//   formatMinutes(m)       "38 min", "3h 57m", "4h", "1d 9h"      (a number of minutes, e.g. quiz time left)
//   dayLabel(d)            "Today", "Tomorrow", "Fri", "21 Dec"
//   dueTag(d)              { label: "Tomorrow", colour: "red" }   (for <Tag>, see "Due soon" on Home)
//   daysFromToday(d)       0 = today, 1 = tomorrow, -1 = yesterday
//   semesterWeek(sem)      { week: 9, of: 14 }, or null outside the teaching weeks

export const TIME_ZONE = "Asia/Kuala_Lumpur";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
});
const weekdayDateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
});
const weekdayFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  weekday: "short",
});
const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
});
const isoDayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }); // "2026-11-30"

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Some systems put a special narrow space before "AM". Use a normal space so server and browser match.
const tidy = (s: string) => s.replace(/[  ]/g, " ").replace(",", "");

export function formatDate(date: Date, withWeekday = false): string {
  return tidy((withWeekday ? weekdayDateFmt : dateFmt).format(date));
}

export function formatTime(date: Date): string {
  return tidy(timeFmt.format(date));
}

export function formatDateTime(date: Date): string {
  return `${formatDate(date, true)}, ${formatTime(date)}`;
}

// Whole calendar days between today and `date`, in Malaysia time.
export function daysFromToday(date: Date, now = new Date()): number {
  const day = (d: Date) => Date.parse(isoDayFmt.format(d)); // midnight UTC of that Malaysian day
  return Math.round((day(date) - day(now)) / DAY);
}

// How long ago, as short as possible. Add " ago" yourself if the design shows it.
export function timeAgo(date: Date, now = new Date()): string {
  const ms = now.getTime() - date.getTime();
  if (ms < MINUTE) return "now";
  if (ms < HOUR) return `${Math.floor(ms / MINUTE)}m`;
  if (ms < DAY) return `${Math.floor(ms / HOUR)}h`;
  if (daysFromToday(date, now) > -7) return tidy(weekdayFmt.format(date));
  return formatDate(date);
}

// How long until `date`. Returns "0 min" once it has passed: check `date < new Date()` for "Closed".
export function timeLeft(date: Date, now = new Date()): string {
  const ms = Math.max(0, date.getTime() - now.getTime());
  if (ms < HOUR) return `${Math.floor(ms / MINUTE)} min`;
  if (ms < DAY) return `${Math.floor(ms / HOUR)}h`;
  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / HOUR);
  return days < 7 && hours > 0 ? `${days}d ${hours}h` : `${days}d`;
}

// A number of minutes, short: minutes under an hour, then hours and minutes, then days and hours.
export function formatMinutes(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} min`;
  if (m < 24 * 60) {
    const rest = m % 60;
    return `${Math.floor(m / 60)}h${rest ? ` ${rest}m` : ""}`;
  }
  const hours = Math.floor((m % (24 * 60)) / 60);
  return `${Math.floor(m / (24 * 60))}d${hours ? ` ${hours}h` : ""}`;
}

// Which teaching week a day is in, for "Week 8 of 14" on Home: 1 for the week starting on `startsOn`
// (a Monday). null before the first week or after the last. The semester comes from getTeachingWeek().
export function semesterWeek(
  semester: { startsOn: Date; weeks: number },
  now = new Date(),
): { week: number; of: number } | null {
  const days = -daysFromToday(semester.startsOn, now);
  const week = Math.floor(days / 7) + 1;
  return days >= 0 && week <= semester.weeks
    ? { week, of: semester.weeks }
    : null;
}

export function dayLabel(date: Date, now = new Date()): string {
  const days = daysFromToday(date, now);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days > 1 && days < 7) return tidy(weekdayFmt.format(date));
  return formatDate(date);
}

// A due date as a coloured tag: red for today and tomorrow, amber this week, grey after that.
export function dueTag(
  date: Date,
  now = new Date(),
): { label: string; colour: "red" | "amber" | "grey" } {
  const days = daysFromToday(date, now);
  const label = dayLabel(date, now);
  if (days <= 1) return { label, colour: "red" };
  if (days < 7) return { label, colour: "amber" };
  return { label, colour: "grey" };
}
