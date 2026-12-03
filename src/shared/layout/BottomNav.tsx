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
import { usePendingHref } from "./usePendingHref";

const TABS = [
  {
    paths: ["/home", "/notifications", "/activities"], // first one is the link; highlighted on any of them
    label: "Home",
    icon: <IconHome />,
  },
  {
    paths: ["/courses", "/results", "/posts", "/materials", "/quizzes"],
    label: "Courses",
    icon: <IconBook2 />,
  },
  { paths: ["/scan"], label: "Scan", icon: <ScanIcon /> },
  { paths: ["/campus"], label: "Campus", icon: <IconBuildingWarehouse /> },
  { paths: ["/me"], label: "Me", icon: <IconUser /> },
];

export function BottomNav() {
  const pathname = usePathname();
  // The tapped tab lights up at once, before its page has loaded.
  const [tapped, setTapped] = usePendingHref();

  return (
    <nav className="border-rule fixed inset-x-0 bottom-0 z-30 border-t bg-white pb-3">
      <div className="mx-auto flex w-full items-end sm:max-w-107.5">
        {TABS.map(({ paths, label, icon }) => {
          const href = paths[0]!;
          const active = tapped
            ? tapped === href
            : paths.some((p) => pathname.startsWith(p));
          const scan = href === "/scan";
          return (
            <Link
              key={href}
              href={href}
              // Load the main tabs fully in the background, so switching between them is instant.
              prefetch={scan ? undefined : true}
              onClick={() => setTapped(href)}
              className={`text-caption flex flex-1 flex-col items-center gap-0.5 ${scan ? "" : "pt-2"} ${active ? "text-blue font-bold" : "text-muted"}`}
            >
              {scan ? (
                <span className="bg-blue -mt-5 flex size-13 items-center justify-center rounded-full text-white shadow-md ring-4 ring-white">
                  {icon}
                </span>
              ) : (
                icon
              )}
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
