import { daysFromToday, formatTime, timeAgo } from "~/shared/dates";

// The time on a post in the list: "1h ago", "Today 9:12 AM", "Yesterday", "Mon", "20 Nov".
export function postTime(date: Date, now = new Date()): string {
  const hours = (now.getTime() - date.getTime()) / 3_600_000;
  const ago = timeAgo(date, now);

  if (hours < 6) return ago === "now" ? "now" : `${ago} ago`; // "5m ago", "2h ago"
  const days = daysFromToday(date, now);
  if (days === 0) return `Today ${formatTime(date)}`;
  if (days === -1) return "Yesterday";
  return ago; // "Mon" or "20 Nov"
}
