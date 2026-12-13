// Owner: Rui Long · Design: screen 12 "Course · lecturer"
import { IconMail, IconPhone } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import type { CourseTabPageProps } from "~/shared/course-tabs";
import { getCourseLecturer } from "~/shared/data";
import { getT } from "~/shared/i18n/server";
import { Avatar, Card, EmptyState, Tag } from "~/shared/ui";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// 600 -> "10:00 AM", 840 -> "2:00 PM"
function clock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h >= 12 ? "PM" : "AM"}`;
}

const buttonStyle =
  "rounded-button text-meta flex h-12 flex-1 items-center justify-center gap-2 px-4 font-bold transition-[scale] duration-150 active:scale-[.97]";

export default async function LecturerTab({ params }: CourseTabPageProps) {
  const t = await getT();
  const { code } = await params;
  const lecturer = await getCourseLecturer(code);
  if (!lecturer) notFound();

  const contact = [
    { label: t("Email"), value: lecturer.email },
    { label: t("Office"), value: lecturer.office },
    { label: t("Phone"), value: lecturer.phone },
  ].filter((row) => row.value);

  return (
    <div className="space-y-5 lg:max-w-3xl">
      <div className="flex flex-col items-center pt-2 text-center">
        <span className="rounded-full border-4 border-white shadow-[0_0_0_1px_var(--color-rule)]">
          <Avatar name={lecturer.name} size="lg" />
        </span>
        <h2 className="text-card-title mt-3 font-extrabold">{lecturer.name}</h2>
        <p className="text-caption text-muted">
          {lecturer.position ?? t("Lecturer")}
        </p>
      </div>

      <div className="flex gap-3">
        <a
          href={`mailto:${lecturer.email}`}
          className={`${buttonStyle} bg-blue text-white`}
        >
          <IconMail className="size-5" />
          {t("Email")}
        </a>
        {lecturer.phone && (
          <a
            href={`tel:${lecturer.phone.replace(/[^\d+]/g, "")}`}
            className={`${buttonStyle} bg-soft text-ink`}
          >
            <IconPhone className="size-5" />
            {t("Call office")}
          </a>
        )}
      </div>

      <Card title={t("Contact")}>
        {contact.map((row) => (
          <div
            key={row.label}
            className="text-meta flex items-center justify-between gap-4 px-4 py-3"
          >
            <span className="text-muted shrink-0">{row.label}</span>
            <span className="min-w-0 text-right font-bold break-words">
              {row.value}
            </span>
          </div>
        ))}
      </Card>

      {lecturer.hours.length === 0 ? (
        <section>
          <h2 className="text-caption mb-2 font-bold">
            {t("Consultation hours")}
          </h2>
          <EmptyState
            title={t("No consultation hours set")}
            text={t("Email your lecturer to arrange a time.")}
            boxed
          />
        </section>
      ) : (
        <Card title={t("Consultation hours")}>
          {lecturer.hours.map((h) => (
            <div
              key={h.id}
              className="text-meta flex items-center gap-4 px-4 py-3"
            >
              <span className="w-10 shrink-0 font-bold">
                {t.date(DAYS[h.day]!)}
              </span>
              <span className="min-w-0 flex-1">
                {t.date(`${clock(h.startMin)} – ${clock(h.endMin)}`)}
              </span>
              {h.booking === "walk-in" ? (
                <Tag colour="green">{t("Walk in")}</Tag>
              ) : (
                <Tag colour="grey">{t("Email first")}</Tag>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
