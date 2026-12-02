"use client"; // needs usePathname to highlight the current tab

import {
  IconBook2,
  IconBuildingWarehouse,
  IconHome,
  IconUser,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ScanIcon } from "~/shared/ui/icons";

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
      className={`text-caption flex flex-1 flex-col items-center gap-0.5 pt-2 ${active ? "text-blue font-bold" : "text-muted"}`}
    >
      {icon}
      {label}
    </Link>
  );
}

export function BottomNav() {
  const scanActive = usePathname().startsWith("/scan");

  return (
    <nav className="border-rule fixed inset-x-0 bottom-0 z-30 border-t bg-white pb-3">
      <div className="mx-auto flex w-full items-end sm:max-w-107.5">
        <Tab
          paths={["/home", "/notifications", "/activities"]}
          label="Home"
          icon={<IconHome />}
        />
        <Tab
          paths={["/courses", "/results", "/posts", "/materials", "/quizzes"]}
          label="Courses"
          icon={<IconBook2 />}
        />
        <Link
          href="/scan"
          className={`text-caption flex flex-1 flex-col items-center gap-0.5 ${scanActive ? "text-blue font-bold" : "text-muted"}`}
        >
          <span className="bg-blue -mt-5 flex size-13 items-center justify-center rounded-full text-white shadow-md ring-4 ring-white">
            <ScanIcon />
          </span>
          Scan
        </Link>
        <Tab
          paths={["/campus"]}
          label="Campus"
          icon={<IconBuildingWarehouse />}
        />
        <Tab paths={["/me"]} label="Me" icon={<IconUser />} />
      </div>
    </nav>
  );
}
