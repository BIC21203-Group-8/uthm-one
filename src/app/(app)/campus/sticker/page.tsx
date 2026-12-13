// Owner: Chen Yan · Design: screen 33 "Vehicle sticker"
import { IconCheck, IconPlus, IconX } from "@tabler/icons-react";
import Link from "next/link";

import { getMySticker, type StickerStep } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { EmptyState } from "~/shared/ui";

import { getT } from "~/shared/i18n/server";
type Props = { searchParams: Promise<{ id?: string }> };

const pillText = {
  blue: "text-blue",
  green: "text-green",
  amber: "text-amber",
  red: "text-red",
  grey: "text-muted",
};

function StepDot({ state }: { state: StickerStep["state"] }) {
  if (state === "done")
    return (
      <span className="bg-blue flex size-6 shrink-0 items-center justify-center rounded-full text-white">
        <IconCheck className="size-4" />
      </span>
    );
  if (state === "failed")
    return (
      <span className="bg-red flex size-6 shrink-0 items-center justify-center rounded-full text-white">
        <IconX className="size-4" />
      </span>
    );
  return (
    <span className="border-rule size-6 shrink-0 rounded-full border-2 bg-white" />
  );
}

export default async function CampusStickerPage({ searchParams }: Props) {
  const t = await getT();

  const { id } = await searchParams;
  const sticker = await getMySticker(id);
  const newButton = (
    <Link
      href="/campus/sticker/new"
      className="rounded-button border-rule text-meta flex h-12 items-center justify-center gap-2 border bg-white font-bold"
    >
      <IconPlus className="size-5" /> {t("New application")}
    </Link>
  );

  return (
    // Fills the screen so "New application" sits at the bottom, just above the nav (screen 33)
    <div className="flex min-h-[calc(100dvh-var(--page-chrome))] flex-col">
      <PageHeader title={t("Vehicle sticker")} backHref="/campus" />

      {!sticker ? (
        <EmptyState
          title={t("No vehicle sticker yet")}
          text={t(
            "You need one to park on campus. Apply with your licence, road tax and grant.",
          )}
        />
      ) : (
        <div className="space-y-5">
          <section className="rounded-card bg-blue p-4 text-white">
            <div className="flex items-start justify-between gap-3">
              <p className="text-caption font-semibold text-white/80 uppercase">
                {sticker.session}
              </p>
              <span
                className={`text-caption rounded-full bg-white px-3 py-1 font-bold whitespace-nowrap ${pillText[sticker.tag.colour]}`}
              >
                {t(sticker.tag.label)}
              </span>
            </div>
            <h2 className="text-heading font-extrabold tracking-wide">
              {sticker.plateNo}
            </h2>
            <p className="text-caption text-white/80">{sticker.validity}</p>
          </section>

          <section>
            <h2 className="text-body mb-2 font-bold">{t("Vehicle")}</h2>
            <dl className="divide-rule rounded-card border-rule divide-y border">
              {sticker.facts.map((f) => (
                <div
                  key={f.label}
                  className="text-meta flex items-center justify-between gap-3 px-4 py-3"
                >
                  <dt className="text-muted">{f.label}</dt>
                  <dd className="text-right font-bold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="text-body mb-3 font-bold">{t("Status")}</h2>
            <ol>
              {sticker.steps.map((s, i) => (
                <li
                  key={s.title}
                  className="relative flex gap-3 pb-5 last:pb-0"
                >
                  {/* the line down to the next step */}
                  {i < sticker.steps.length - 1 && (
                    <span
                      aria-hidden
                      className={`absolute top-6 bottom-0 left-[11px] w-0.5 ${s.state === "done" ? "bg-blue" : "bg-rule"}`}
                    />
                  )}
                  <StepDot state={s.state} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p
                        className={`text-meta font-bold ${s.state === "todo" ? "text-muted" : ""}`}
                      >
                        {s.title}
                      </p>
                      {s.date && (
                        <span className="text-caption text-muted shrink-0">
                          {s.date}
                        </span>
                      )}
                    </div>
                    {s.text && (
                      <p className="text-caption text-muted mt-1">{s.text}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      <div className="mt-auto pt-5">{newButton}</div>
    </div>
  );
}
