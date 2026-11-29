"use client"; // needs usePathname to highlight the current tab

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BookIcon, CampusIcon, HomeIcon, ScanIcon, UserIcon } from "~/shared/ui/icons";

type TabProps = {
  paths: string[]; // first one is the link; the tab is highlighted on any of them
  label: string;
  icon: React.ReactNode;
};

function Tab({ paths, label, icon }: TabProps) {
  const pathname = usePathname();
  const active = paths.some((p) => pathname.startsWith(p));
  return (
    <Link
      href={paths[0]!}
      className={`flex flex-1 flex-col items-center gap-0.5 pt-2 text-caption ${active ? "font-bold text-blue" : "text-muted"}`}
    >
      {icon}
      {label}
    </Link>
  );
}

export function BottomNav() {
  const scanActive = usePathname().startsWith("/scan");

  return (
    <nav className="fixed inset-x-0 bottom-0 border-t border-rule bg-white pb-3">
      <div className="mx-auto flex max-w-[430px] items-end">
        <Tab paths={["/home", "/notifications"]} label="Home" icon={<HomeIcon />} />
        <Tab paths={["/courses", "/results"]} label="Courses" icon={<BookIcon />} />
        <Link
          href="/scan"
          className={`flex flex-1 flex-col items-center gap-0.5 text-caption ${scanActive ? "font-bold text-blue" : "text-muted"}`}
        >
          <span className="-mt-5 flex size-13 items-center justify-center rounded-full bg-blue text-white shadow-md ring-4 ring-white">
            <ScanIcon />
          </span>
          Scan
        </Link>
        <Tab paths={["/campus"]} label="Campus" icon={<CampusIcon />} />
        <Tab paths={["/me"]} label="Me" icon={<UserIcon />} />
      </div>
    </nav>
  );
}
