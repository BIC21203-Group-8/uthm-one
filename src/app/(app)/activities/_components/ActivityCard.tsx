// One activity or quiz in a list: screens 20 "All activities" and 21 "Course · activities".
import {
  IconCheck,
  IconClock,
  IconFileText,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import Link from "next/link";

import type { ActivityItem } from "~/shared/data";
import {
  daysFromToday,
  dueTag,
  formatDate,
  formatDateTime,
  formatTime,
} from "~/shared/dates";
import { Tag } from "~/shared/ui";

import { getT } from "~/shared/i18n/server";
type Props = {
  item: ActivityItem;
  // "all" (screen 20) names the course: "Individual · BIC21203".
  // "course" (screen 21) is inside one course already: "Lab · 3%".
  context?: "all" | "course";
};

const TYPE_ICON = {
  individual: IconUser,
  group: IconUsers,
  quiz: IconFileText,
};
const TYPE_LABEL = { individual: "Individual", group: "Group", quiz: "Quiz" };

export async function ActivityCard({ item, context = "all" }: Props) {
  const t = await getT();
  const TypeIcon = TYPE_ICON[item.type];
  const openQuiz = item.quizState === "open" && item.tab === "todo";
  const kind = item.kind.charAt(0).toUpperCase() + item.kind.slice(1);

  return (
    <Link
      href={item.href}
      className={`rounded-card block border p-4 ${
        openQuiz ? "border-blue-rule bg-blue-tint" : "border-rule bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-body min-w-0 font-bold">{item.title}</p>
        <ItemTag item={item} />
      </div>

      <p className="text-caption text-muted mt-1 flex items-center gap-1 font-semibold">
        <TypeIcon className="size-4 shrink-0" />
        {context === "all"
          ? `${t(TYPE_LABEL[item.type])} · ${item.courseCode}`
          : `${t(kind)}${item.outOf != null ? ` · ${item.outOf}%` : ""}`}
      </p>

      <p className="text-caption text-muted mt-1 flex items-center gap-1">
        {item.tab === "todo" ? (
          <IconClock className="size-4 shrink-0" />
        ) : (
          <IconCheck className="size-4 shrink-0" />
        )}
        <span className="truncate">{whenText(item, t)}</span>
        {statusText(item, t) && (
          <span className="ml-3 truncate">{statusText(item, t)}</span>
        )}
      </p>
    </Link>
  );
}

async function ItemTag({ item }: { item: ActivityItem }) {
  const t = await getT();

  if (item.tab === "graded" && item.score != null) {
    const outOf = item.type === "quiz" ? item.totalMarks : item.outOf;
    return (
      <Tag colour="green">
        {item.score}
        {outOf != null && ` / ${outOf}`}
      </Tag>
    );
  }
  if (item.tab !== "todo") {
    return item.late ? (
      <Tag colour="amber">{t("Late")}</Tag>
    ) : (
      <Tag colour="green">{t("Submitted")}</Tag>
    );
  }
  if (item.quizState === "open") return <Tag colour="blue">{t("Open")}</Tag>;
  if (item.quizState === "upcoming")
    return <Tag colour="blue">{t("Upcoming")}</Tag>;
  if (item.dueAt < new Date()) return <Tag colour="red">{t("Overdue")}</Tag>;
  const due = dueTag(item.dueAt);
  return <Tag colour={due.colour}>{t.date(due.label)}</Tag>;
}

type T = Awaited<ReturnType<typeof getT>>;

// "Tue 1 Dec, 11:59 PM", "Closes 3:30 PM", "Submitted 23 Nov, 10:14 PM"
function whenText(item: ActivityItem, t: T) {
  if (item.tab !== "todo") {
    const at = item.submittedAt ?? item.dueAt;
    const when = t.date(`${formatDate(at)}, ${formatTime(at)}`);
    return item.type === "quiz"
      ? t("Taken {when}", { when })
      : t("Submitted {when}", { when });
  }
  if (item.quizState === "upcoming" && item.opensAt) {
    return t("Opens {when}", { when: t.date(formatDateTime(item.opensAt)) });
  }
  if (item.quizState === "open") {
    return daysFromToday(item.dueAt) === 0
      ? t("Closes {when}", { when: t.date(formatTime(item.dueAt)) })
      : t("Closes {when}", { when: t.date(formatDateTime(item.dueAt)) });
  }
  return t.date(formatDateTime(item.dueAt));
}

// "Not submitted", "1 file from your group", "Group 4", "20 min"
function statusText(item: ActivityItem, t: T) {
  if (item.tab !== "todo") return null;
  if (item.type === "quiz")
    return t("{minutes} min", { minutes: item.durationMin });
  if (item.type === "individual") return t("Not submitted");
  if (item.groupFiles > 0) {
    return item.groupFiles === 1
      ? t("1 file from your group")
      : t("{count} files from your group", { count: item.groupFiles });
  }
  return item.groupName ?? t("No group yet");
}
