// The grey box at the top of an assignment: "Due Tue 1 Dec, 11:59 PM ... 1d 9h left" (screens 22, 24).
import { formatDateTime, timeLeft } from "~/shared/dates";

import { getT } from "~/shared/i18n/server";
export async function DueBox({ dueAt, note }: { dueAt: Date; note: string }) {
  const t = await getT();

  const closed = dueAt <= new Date();
  return (
    <div className="rounded-card bg-soft flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <p className="text-meta font-bold">
          {t("Due")} {t.date(formatDateTime(dueAt))}
        </p>
        <p className="text-caption text-muted">{note}</p>
      </div>
      <div className="shrink-0 text-right">
        {closed ? (
          <p className="text-meta text-red font-extrabold">{t("Past due")}</p>
        ) : (
          <>
            <p className="text-heading text-blue leading-none font-extrabold">
              {t.date(timeLeft(dueAt))}
            </p>
            <p className="text-caption text-muted">{t("left")}</p>
          </>
        )}
      </div>
    </div>
  );
}
