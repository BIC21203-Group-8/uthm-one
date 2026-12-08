// Owner: Chen Yan · Design: screen 34 "Sticker application" (34b: errors)
//
//   page.tsx                   server: the frame
//   _components/StickerForm    browser: the form, counts what to fix as you type
//   rules.ts                   the checks, shared by the form and the action
//   actions.ts                 server: checks again and saves
import { PageHeader } from "~/shared/layout/PageHeader";

import { StickerForm } from "./_components/StickerForm";

import { getT } from "~/shared/i18n/server";
export default async function CampusNewStickerPage() {
  const t = await getT();

  return (
    // The Submit bar takes the place of the bottom nav on this screen (34).
    <div
      data-hide-nav
      className="flex min-h-[calc(100dvh-var(--page-top))] flex-col"
    >
      <PageHeader title={t("New sticker application")} backHref="/campus" />
      <StickerForm />
    </div>
  );
}
