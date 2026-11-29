import Link from "next/link";

import { ChevronRightIcon } from "./icons";

type ListRowProps = {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode; // shown on the left
  right?: React.ReactNode; // shown on the right, e.g. a value, a Tag or a Toggle
  href?: string; // if set, the row is a link and gets an arrow
};

// One row in a list. Put several inside a <Card>.
export function ListRow({ title, subtitle, icon, right, href }: ListRowProps) {
  const content = (
    <div className="flex min-h-11 items-center gap-3 px-4 py-2">
      {icon}
      <div className="min-w-0 flex-1">
        <p className="truncate text-meta font-semibold">{title}</p>
        {subtitle && <p className="truncate text-caption text-muted">{subtitle}</p>}
      </div>
      {right && <div className="text-caption text-muted">{right}</div>}
      {href && <ChevronRightIcon className="size-5 text-blue" />}
    </div>
  );

  return href ? (
    <Link href={href} className="block">
      {content}
    </Link>
  ) : (
    content
  );
}
