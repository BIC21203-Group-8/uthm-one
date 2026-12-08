// Owner: Rui Long · Design: screen 07 "Course · overview"
import Link from "next/link";
import { notFound } from "next/navigation";

import type { CourseTabPageProps } from "~/shared/course-tabs";
import { getCourseOverview, getMyEnrollment } from "~/shared/data";
import { dueTag, formatTime, timeAgo } from "~/shared/dates";
import { courseworkPercent } from "~/shared/grades";
import { Avatar, EmptyState, Tag, TintCard } from "~/shared/ui";

import { getT } from "~/shared/i18n/server";
export default async function OverviewTab({ params }: CourseTabPageProps) {
  const t = await getT();

  const { code } = await params;
  const [overview, enrollment] = await Promise.all([
    getCourseOverview(code),
    getMyEnrollment(code),
  ]);
  if (!overview || !enrollment) notFound();

  const { course, quiz, attendancePercent, post, activities } = overview;
  const coursework = courseworkPercent(enrollment.marks);

  // "Mon 2:00 PM, BK4" → day "Mon", time "2 PM"
  const [classTime = ""] = course.section.schedule.split(",");
  const [day, ...time] = classTime.split(" ");

  const stats = [
    {
      label: t("Attendance"),
      value: attendancePercent ?? "–",
      unit: attendancePercent === null ? "" : "%",
    },
    {
      label: t("Coursework"),
      value: coursework ?? "–",
      unit: coursework === null ? "" : "%",
    },
    {
      label: t("Next class"),
      value: day,
      unit: t.date(formatClock(time.join(" "))),
    },
  ];

  const ago = post && t.date(timeAgo(post.createdAt));

  return (
    <div className="space-y-5 lg:grid lg:grid-cols-2 lg:items-start lg:space-y-0 lg:gap-x-8 lg:gap-y-6">
      {/* 1. Open quiz (only shown while a quiz is open) */}
      {quiz && (
        <TintCard className="flex items-center gap-3 p-4 lg:col-span-2">
          <div className="min-w-0 flex-1">
            <p className="text-caption text-blue font-bold">
              {t("Open now · closes")} {t.date(formatTime(quiz.closesAt))}
            </p>
            <h2 className="text-body font-extrabold">{quiz.title}</h2>
            <p className="text-caption text-muted">
              {quiz._count.questions} {t("questions ·")} {quiz.durationMin}{" "}
              {t("minutes · 1 attempt")}
            </p>
          </div>
          <Link
            href={`/quizzes/${quiz.id}`}
            className="rounded-button bg-blue text-meta flex h-12 items-center px-5 font-bold text-white"
          >
            {quiz.attempts.length > 0 ? t("Continue") : t("Start")}
          </Link>
        </TintCard>
      )}

      {/* 2. Three numbers */}
      <section className="rounded-card border-rule divide-rule grid grid-cols-3 divide-x border lg:col-span-2">
        {stats.map((stat) => (
          <div key={stat.label} className="p-3">
            <p className="text-caption text-muted">{stat.label}</p>
            <p className="text-card-title font-extrabold">
              {stat.value}
              <span className="text-caption ml-0.5 font-extrabold whitespace-nowrap">
                {stat.unit}
              </span>
            </p>
          </div>
        ))}
      </section>

      {/* 3. Latest post */}
      <section>
        <SectionTitle
          title={t("Latest post")}
          link={t("All posts")}
          href={`/courses/${code}/posts`}
        />
        {post ? (
          <Link href={`/posts/${post.id}`} className="flex gap-3 py-2">
            <Avatar name={post.author} />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <p className="text-meta font-bold">{post.author}</p>
                <span className="text-caption text-muted">
                  {ago && /\d[mh]$/.test(ago) ? t("{ago} ago", { ago }) : ago}
                </span>
              </div>
              <p className="text-meta">{post.body}</p>
            </div>
          </Link>
        ) : (
          <EmptyState title={t("No posts yet")} boxed />
        )}
      </section>

      {/* 4. Due soon */}
      <section>
        <SectionTitle
          title={t("Due soon")}
          link={t("Activities")}
          href={`/courses/${code}/activities`}
        />
        {activities.length > 0 ? (
          <div className="divide-rule divide-y">
            {activities.map((activity) => {
              const due = dueTag(activity.dueAt);
              const who = activity.isGroup
                ? (activity.groups[0]?.name ?? t("Group"))
                : t("Individual");
              return (
                <Link
                  key={activity.id}
                  href={`/activities/${activity.id}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-meta font-semibold">{activity.title}</p>
                    <p className="text-caption text-muted font-normal">
                      {who} · {t.date(formatTime(activity.dueAt))}
                    </p>
                  </div>
                  <Tag colour={due.colour}>{t.date(due.label)}</Tag>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState title={t("Nothing due")} boxed />
        )}
      </section>
    </div>
  );
}

function SectionTitle(props: { title: string; link: string; href: string }) {
  return (
    <div className="mb-1 flex items-center justify-between">
      <h2 className="text-body font-extrabold">{props.title}</h2>
      <Link href={props.href} className="text-meta text-blue font-bold">
        {props.link}
      </Link>
    </div>
  );
}

// "2:00 PM" → "2 PM"; "10:00 AM" → "10 AM". Keep minutes when not on the hour.
function formatClock(time: string): string {
  return time.replace(/:00(?=\s|$)/, "");
}
