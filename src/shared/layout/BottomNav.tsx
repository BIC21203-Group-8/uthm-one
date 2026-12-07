"use client"; // needs usePathname to highlight the current tab

import {
  IconBook2,
  IconBuildingWarehouse,
  IconHome,
  IconUser,
} from "@tabler/icons-react";
import Image from "next/image";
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
    <nav className="border-rule fixed inset-x-0 bottom-0 z-30 border-t bg-white pb-3 lg:static lg:order-first lg:w-60 lg:shrink-0 lg:overflow-y-auto lg:border-t-0 lg:border-r lg:px-4 lg:py-6">
      <div className="mb-6 hidden items-center gap-3 px-3 lg:flex">
        <Image src="/icons/icon.svg" alt="" width={36} height={36} />
        <span className="text-card-title font-extrabold">UTHM One</span>
      </div>
      <div className="mx-auto flex w-full max-w-2xl items-end lg:max-w-none lg:flex-col lg:items-stretch lg:gap-1">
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
              className={`text-caption lg:rounded-button lg:text-body flex flex-1 flex-col items-center gap-0.5 lg:flex-none lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 ${scan ? "" : "pt-2 lg:pt-2.5"} ${active ? "text-blue lg:bg-blue-soft font-bold" : "text-muted"}`}
            >
              {scan ? (
                <span className="bg-blue -mt-5 flex size-13 items-center justify-center rounded-full text-white shadow-md ring-4 ring-white lg:mt-0 lg:size-6 lg:shadow-none lg:ring-0 lg:[&_svg]:size-4">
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
