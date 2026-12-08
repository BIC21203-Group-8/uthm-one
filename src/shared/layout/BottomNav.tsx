"use client"; // needs usePathname to highlight the current tab

import {
  IconBook2,
  IconBuildingWarehouse,
  IconHome,
  IconUser,
} from "@tabler/icons-react";
import { m } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ScanIcon } from "~/shared/ui/icons";
import { usePendingHref } from "./usePendingHref";

import { useT } from "~/shared/i18n/client";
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

// Phone and tablet: the tab bar along the bottom. Desktop: a blue sidebar with the logo, a Scan button,
// the main pages and, at the bottom, the signed-in student (`account`, filled in by the server).
export function BottomNav({ account }: { account?: React.ReactNode }) {
  const t = useT();

  const pathname = usePathname();
  // The tapped tab lights up at once, before its page has loaded.
  const [tapped, setTapped] = usePendingHref();

  return (
    <nav className="border-rule lg:bg-blue fixed inset-x-0 bottom-0 z-30 border-t bg-white pb-3 lg:static lg:order-first lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-t-0 lg:px-4 lg:py-6 lg:pb-5">
      <Link
        href="/home"
        aria-label={t("UTHM One home")}
        className="mb-7 hidden justify-center lg:flex"
      >
        <Image
          src="/images/uthm-one-logo-white.png"
          alt="UTHM One"
          width={491}
          height={111}
          className="h-auto w-40"
        />
      </Link>

      <Link
        href="/scan"
        className="rounded-button text-blue text-meta mb-6 hidden h-11 items-center justify-center gap-2 bg-white font-bold transition-[scale] active:scale-[.97] lg:flex"
      >
        <ScanIcon className="size-5" />
        {t("Scan attendance")}
      </Link>

      <div className="mx-auto flex w-full items-end lg:max-w-none lg:flex-col lg:items-stretch lg:gap-1">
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
              className={`text-caption lg:rounded-button lg:text-meta relative isolate flex flex-1 flex-col items-center gap-0.5 transition-[color,scale] active:scale-95 lg:flex-none lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 ${scan || href === "/me" ? "lg:hidden" : ""} ${scan ? "" : "pt-2 lg:pt-2.5"} ${active ? "text-blue font-bold lg:text-white" : "text-muted lg:text-white/75 lg:hover:bg-white/10"}`}
            >
              {/* The marker slides over to the new tab: a line along the top on phones, a pill on desktop */}
              {active && !scan && (
                <>
                  <m.span
                    layoutId="nav-line"
                    className="bg-blue absolute inset-x-5 -top-px h-0.5 rounded-full lg:hidden"
                  />
                  <m.span
                    layoutId="nav-pill"
                    className="rounded-button absolute inset-0 -z-10 hidden bg-white/15 lg:block"
                  />
                </>
              )}
              {scan ? (
                <span className="bg-blue -mt-5 flex size-13 items-center justify-center rounded-full text-white shadow-md ring-4 ring-white">
                  {icon}
                </span>
              ) : (
                icon
              )}
              {t(label)}
            </Link>
          );
        })}
      </div>

      <div className="mt-auto hidden pt-6 lg:block">{account}</div>
    </nav>
  );
}
