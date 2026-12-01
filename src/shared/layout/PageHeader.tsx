import { IconChevronLeft } from "@tabler/icons-react";
import Link from "next/link";

import { getUnreadNotificationCount } from "~/shared/data";
import { BellButton } from "~/shared/ui/BellButton";

type PageHeaderProps = {
  title: string;
  backHref?: string; // set this on inner pages: shows a back button instead of the bell
  right?: React.ReactNode; // optional action on the right of an inner page, e.g. "Mark all read"
};

export async function PageHeader({ title, backHref, right }: PageHeaderProps) {
  if (backHref) {
    return (
      <header className="sticky top-0 z-20 -mt-3 mb-4 flex min-h-12 items-center gap-3 bg-white pt-3">
        <Link
          href={backHref}
          aria-label="Back"
          className="bg-soft flex size-10 items-center justify-center rounded-full"
        >
          <IconChevronLeft className="size-5" />
        </Link>
        <h1 className="text-card-title flex-1 font-extrabold">{title}</h1>
        {right}
      </header>
    );
  }

  const count = await getUnreadNotificationCount();
  return (
    <header className="sticky top-0 z-20 -mt-3 mb-3 flex items-center justify-between bg-white pt-3">
      <h1 className="text-page-title font-extrabold">{title}</h1>
      <BellButton count={count} />
    </header>
  );
}
