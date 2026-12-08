"use client"; // reads the language, so the back button is read out in the right one

import { IconChevronLeft } from "@tabler/icons-react";
import Link from "next/link";

import { useT } from "~/shared/i18n/client";
import { BellButton } from "~/shared/ui/BellButton";

type PageHeaderBarProps = {
  title: React.ReactNode;
  backHref?: string; // inner pages: a back button instead of the bell
  right?: React.ReactNode; // inner pages: an action on the right
  bell?: React.ReactNode; // top-level pages: the bell (defaults to one with no count)
  backLabel?: string; // read out by screen readers; pass the translated word
};

// What a page header looks like, without loading anything. <PageHeader> fills in the bell's count;
// the loading skeletons use this directly so the title shows the moment a link is tapped.
export function PageHeaderBar({
  title,
  backHref,
  right,
  bell = <BellButton />,
  backLabel,
}: PageHeaderBarProps) {
  const t = useT();
  backLabel ??= t("Back");
  if (backHref) {
    return (
      <header className="sticky top-0 z-20 -mt-3 mb-4 flex min-h-12 items-center gap-3 bg-white pt-3">
        <Link
          href={backHref}
          aria-label={backLabel}
          className="bg-soft flex size-10 shrink-0 items-center justify-center rounded-full"
        >
          <IconChevronLeft className="size-5" />
        </Link>
        <h1 className="text-card-title flex-1 font-extrabold">{title}</h1>
        {right}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-20 -mt-3 mb-3 flex items-center justify-between bg-white pt-3">
      <h1 className="text-page-title font-extrabold">{title}</h1>
      {bell}
    </header>
  );
}
