import { daysFromToday, formatTime, timeAgo } from "~/shared/dates";
import type { Translator } from "~/shared/i18n/translate";

// The time on a post in the list: "1h ago", "Today 9:12 AM", "Yesterday", "Mon", "20 Nov".
export function postTime(date: Date, t: Translator, now = new Date()): string {
  const hours = (now.getTime() - date.getTime()) / 3_600_000;
  const ago = timeAgo(date, now);

  if (hours < 6) return ago === "now" ? t.date(ago) : t("{ago} ago", { ago }); // "5m ago", "2h ago"
  const days = daysFromToday(date, now);
  if (days === 0) return t("Today {time}", { time: t.date(formatTime(date)) });
  if (days === -1) return t("Yesterday");
  return t.date(ago); // "Mon" or "20 Nov"
}
