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

export function ActivityCard({ item, context = "all" }: Props) {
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
          ? `${TYPE_LABEL[item.type]} · ${item.courseCode}`
          : `${kind}${item.outOf != null ? ` · ${item.outOf}%` : ""}`}
      </p>

      <p className="text-caption text-muted mt-1 flex items-center gap-1">
        {item.tab === "todo" ? (
          <IconClock className="size-4 shrink-0" />
        ) : (
          <IconCheck className="size-4 shrink-0" />
        )}
        <span className="truncate">{whenText(item)}</span>
        {statusText(item) && (
          <span className="ml-3 truncate">{statusText(item)}</span>
        )}
      </p>
    </Link>
  );
}

function ItemTag({ item }: { item: ActivityItem }) {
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
      <Tag colour="amber">Late</Tag>
    ) : (
      <Tag colour="green">Submitted</Tag>
    );
  }
  if (item.quizState === "open") return <Tag colour="blue">Open</Tag>;
  if (item.quizState === "upcoming") return <Tag colour="blue">Upcoming</Tag>;
  if (item.dueAt < new Date()) return <Tag colour="red">Overdue</Tag>;
  const due = dueTag(item.dueAt);
  return <Tag colour={due.colour}>{due.label}</Tag>;
}

// "Tue 1 Dec, 11:59 PM", "Closes 3:30 PM", "Submitted 23 Nov, 10:14 PM"
function whenText(item: ActivityItem) {
  if (item.tab !== "todo") {
    const at = item.submittedAt ?? item.dueAt;
    return `${item.type === "quiz" ? "Taken" : "Submitted"} ${formatDate(at)}, ${formatTime(at)}`;
  }
  if (item.quizState === "upcoming" && item.opensAt) {
    return `Opens ${formatDateTime(item.opensAt)}`;
  }
  if (item.quizState === "open") {
    return daysFromToday(item.dueAt) === 0
      ? `Closes ${formatTime(item.dueAt)}`
      : `Closes ${formatDateTime(item.dueAt)}`;
  }
  return formatDateTime(item.dueAt);
}

// "Not submitted", "1 file from your group", "Group 4", "20 min"
function statusText(item: ActivityItem) {
  if (item.tab !== "todo") return null;
  if (item.type === "quiz") return `${item.durationMin} min`;
  if (item.type === "individual") return "Not submitted";
  if (item.groupFiles > 0) {
    return `${item.groupFiles} ${item.groupFiles === 1 ? "file" : "files"} from your group`;
  }
  return item.groupName ?? "No group yet";
}
