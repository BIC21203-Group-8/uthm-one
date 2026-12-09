"use client"; // reads the URL being opened, to draw that page's placeholders

import { IconChevronLeft } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { HomeHero } from "~/app/(app)/home/_components/HomeHero";
import { HomeSheet } from "~/app/(app)/home/_components/HomeSheet";
import { HomeSkeleton } from "~/app/(app)/home/_components/HomeSkeleton";
import { COURSE_TABS } from "~/shared/course-tabs";
import { BellButton } from "~/shared/ui/BellButton";
import { Photo } from "~/shared/ui/Photo";
import { Bone, SkeletonRows, SkeletonSectionTitle } from "~/shared/ui/Skeleton";
import { PageHeaderBar } from "./PageHeaderBar";

import { useT } from "~/shared/i18n/client";
import type { Translator } from "~/shared/i18n/translate";
// What you see the moment you tap a link, while the page loads on the server.
// Everything that never changes (titles, back buttons, tabs, the photo headers) is drawn for real,
// so only the data itself is grey. Every loading.tsx in the app renders this.
//
// inCourse: rendered under a course's photo header and tabs (switching tabs), so draw only the tab's content.
export function RouteSkeleton({ inCourse = false }: { inCourse?: boolean }) {
  const [section, id] = usePathname().split("/").filter(Boolean);
  // The pages that use the wider desktop column (data-wide) get it while loading too,
  // so the layout doesn't jump when the real page arrives.
  const wide =
    section === "home" ||
    section === "results" ||
    section === "courses" ||
    (!id && ["campus", "activities", "me"].includes(section ?? ""));
  const body = <SkeletonBody inCourse={inCourse} />;
  return wide ? <div data-wide>{body}</div> : body;
}

function SkeletonBody({ inCourse }: { inCourse: boolean }) {
  const t = useT();

  const path = usePathname();
  const query = useSearchParams();
  const [section, id, sub] = path.split("/").filter(Boolean);

  if (inCourse) return <Pulse>{courseTab(sub)}</Pulse>;

  switch (section) {
    case "home":
      return (
        <div className="pb-6">
          <HomeHero />
          <HomeSheet>
            <HomeSkeleton />
          </HomeSheet>
        </div>
      );

    case "courses":
      return id ? <CourseScreen code={id} tab={sub} /> : <CoursesScreen />;

    case "results":
      return (
        <Pulse>
          <PageHeaderBar title={t("Results")} backHref="/courses" />
          <div className="rounded-card bg-blue/15 h-32" />
          <SkeletonSectionTitle link={false} />
          <SkeletonRows count={5} />
        </Pulse>
      );

    case "campus":
      return campus(id, sub, t);

    case "me":
      return me(id, t);

    case "activities":
      if (!id) return <ActivitiesScreen query={query} />;
      return (
        <Pulse hideNav={sub === "group"}>
          <PageHeaderBar
            title={
              sub === "group" ? (
                t("Choose a group")
              ) : (
                <Bone className="h-5 w-48" />
              )
            }
            backHref="/activities"
          />
          <DetailBody />
        </Pulse>
      );

    case "notifications":
      if (!id) return <NotificationsScreen query={query} />;
      return (
        <Pulse>
          <PageHeaderBar title={t("Announcement")} backHref="/notifications" />
          <DetailBody />
        </Pulse>
      );

    case "quizzes":
      return (
        <Pulse hideNav={sub === "attempt"}>
          {sub === "attempt" ? (
            <div className="space-y-4 pt-3">
              <Bone className="h-2 w-full" />
              <Bone className="h-5 w-2/3" />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded-card bg-rule h-13" />
              ))}
            </div>
          ) : (
            <>
              <PageHeaderBar title={t("Quiz")} backHref="/courses" />
              <DetailBody />
            </>
          )}
        </Pulse>
      );

    case "scan":
      // The camera screen covers everything, bottom nav included.
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#11151f]">
          <div className="size-60 animate-pulse rounded-3xl border-2 border-white/25" />
        </div>
      );

    case "posts":
      return (
        <Pulse>
          <PageHeaderBar title={t("Post")} backHref="/courses" />
          <DetailBody />
        </Pulse>
      );

    case "materials":
      return (
        <Pulse>
          <PageHeaderBar title={t("Lecture recording")} backHref="/courses" />
          <div className="rounded-card bg-rule aspect-video" />
          <DetailBody />
        </Pulse>
      );

    case "registration":
      return (
        <Pulse>
          <PageHeaderBar
            title={
              id === "timetable"
                ? t("Your timetable")
                : t("Course registration")
            }
            backHref={id ? "/registration" : "/home"}
          />
          <SkeletonRows count={5} boxed />
        </Pulse>
      );
  }

  return (
    <Pulse>
      <PageHeaderBar title={<Bone className="h-7 w-40" />} />
      <div className="rounded-card bg-rule h-24" />
      <SkeletonRows />
    </Pulse>
  );
}

// ── Pieces ─────────────────────────────────────────────────────────────────────────────

function Pulse({
  children,
  hideNav = false,
}: {
  children: React.ReactNode;
  hideNav?: boolean; // pages that hide the bottom nav (quiz, booking, forms) hide it while loading too
}) {
  return (
    <div
      data-skeleton
      aria-busy
      data-hide-nav={hideNav || undefined}
      className="space-y-4"
    >
      {children}
    </div>
  );
}

// Title, a date line and a few paragraphs: the inside of most detail pages.
function DetailBody() {
  return (
    <>
      <Bone className="h-6 w-4/5" />
      <Bone className="h-3.5 w-1/3" />
      <div className="space-y-2.5 pt-1">
        <Bone className="h-3.5 w-full" />
        <Bone className="h-3.5 w-full" />
        <Bone className="h-3.5 w-5/6" />
        <Bone className="h-3.5 w-2/3" />
      </div>
      <div className="rounded-card bg-rule h-24" />
    </>
  );
}

// The grey bar of options, with the one being opened already picked.
function Segments({ labels, picked }: { labels: string[]; picked: number }) {
  const t = useT();
  return (
    <div className="rounded-field bg-soft flex gap-1 p-1">
      {labels.map((label, i) => (
        <span
          key={label}
          className={`text-caption flex h-9 flex-1 items-center justify-center rounded-[8px] font-bold ${
            i === picked ? "text-ink bg-white shadow-sm" : "text-muted"
          }`}
        >
          {t(label)}
        </span>
      ))}
    </div>
  );
}

// ── Screens ────────────────────────────────────────────────────────────────────────────

function CoursesScreen() {
  const t = useT();

  return (
    <Pulse>
      <PageHeaderBar title={t("Courses")} />
      <div className="flex items-center justify-between">
        <Bone className="h-8 w-32" />
        <Bone className="h-3.5 w-36" />
      </div>
      <SkeletonRows count={5} boxed icon="size-11 rounded-lg" />
      <div className="rounded-card bg-rule h-16" />
    </Pulse>
  );
}

// A course: the same photo header and tabs as courses/[code]/layout.tsx, with the code from the URL.
function CourseScreen({
  code,
  tab = "overview",
}: {
  code: string;
  tab?: string;
}) {
  const t = useT();

  return (
    <div data-skeleton aria-busy>
      <header className="bg-blue relative -mx-4 -mt-3 h-44 text-white lg:mx-0 lg:mt-0 lg:overflow-hidden lg:rounded-3xl">
        <Photo
          src="/images/campus.jpg"
          alt=""
          fill
          quality={90}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/60" />
        <div className="absolute inset-x-4 top-4 flex justify-between">
          <Link
            href="/courses"
            aria-label={t("Back")}
            className="flex size-10 items-center justify-center rounded-full bg-white/20"
          >
            <IconChevronLeft className="size-5" />
          </Link>
          <BellButton onPhoto />
        </div>
        <div className="absolute inset-x-4 bottom-4 space-y-2">
          <div className="skeleton-bone h-6 w-3/4 rounded-full bg-white/35" />
          <p className="text-caption text-white/85">
            {decodeURIComponent(code)}
          </p>
        </div>
      </header>
      <nav className="border-rule -mx-4 flex [scrollbar-width:none] gap-5 overflow-x-auto border-b px-4 lg:mx-0 lg:px-0">
        {COURSE_TABS.map((x) => (
          <span
            key={x.segment}
            className={`text-meta border-b-2 py-3 whitespace-nowrap ${
              x.segment === tab
                ? "border-blue text-ink font-bold"
                : "text-muted border-transparent"
            }`}
          >
            {t(x.label)}
          </span>
        ))}
      </nav>
      <div className="pt-4">{courseTab(tab)}</div>
    </div>
  );
}

// The inside of one course tab.
function courseTab(tab: string | undefined) {
  switch (tab) {
    case "marks":
      return (
        <div className="space-y-4">
          <div className="rounded-card bg-rule h-24" />
          <SkeletonRows count={4} boxed icon="hidden" />
        </div>
      );
    case "lecturer":
      // centred photo and name, Email and Call office, then the contact card (screen 12)
      return (
        <div className="space-y-5">
          <div className="flex flex-col items-center gap-2 pt-2">
            <div className="bg-rule size-20 rounded-full" />
            <Bone className="h-4 w-1/2" />
            <Bone className="h-3 w-2/3" />
          </div>
          <div className="flex gap-3">
            <div className="rounded-button bg-rule h-12 flex-1" />
            <div className="rounded-button bg-rule h-12 flex-1" />
          </div>
          <SkeletonRows count={3} boxed icon="hidden" />
        </div>
      );
    case "overview":
    case undefined:
      return (
        <div className="space-y-4">
          <div className="rounded-card bg-rule h-20" />
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-card bg-rule h-20" />
            <div className="rounded-card bg-rule h-20" />
          </div>
          <SkeletonRows count={2} />
        </div>
      );
    default:
      return <SkeletonRows count={5} />;
  }
}

function campus(
  id: string | undefined,
  sub: string | undefined,
  t: Translator,
) {
  if (id === "booking") {
    return (
      <Pulse hideNav>
        <PageHeaderBar title={t("Book a court")} backHref="/campus" />
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <Bone key={i} className="h-9 flex-1" />
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 24 }, (_, i) => (
            <div key={i} className="bg-rule h-10 rounded-lg" />
          ))}
        </div>
      </Pulse>
    );
  }
  if (id === "sticker") {
    return sub === "new" ? (
      <Pulse hideNav>
        <PageHeaderBar
          title={t("New sticker application")}
          backHref="/campus"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <Bone className="h-3 w-24" />
            <div className="rounded-field bg-rule h-12" />
          </div>
        ))}
      </Pulse>
    ) : (
      <Pulse>
        <PageHeaderBar title={t("Vehicle sticker")} backHref="/campus" />
        <div className="rounded-card bg-rule h-36" />
        <SkeletonRows count={4} icon="size-8 rounded-full" />
      </Pulse>
    );
  }
  if (id === "bookings") {
    return (
      <Pulse>
        <PageHeaderBar title={t("My booking")} backHref="/campus" />
        <div className="rounded-card bg-rule mx-auto size-56" />
        <SkeletonRows count={3} boxed icon="hidden" />
      </Pulse>
    );
  }

  return (
    <Pulse>
      <PageHeaderBar title={t("Campus")} />
      <section>
        <SkeletonSectionTitle title={t("Your bookings")} />
        <SkeletonRows count={2} boxed />
      </section>
      <section>
        <SkeletonSectionTitle title={t("Book a court")} />
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="rounded-card bg-rule h-24" />
          ))}
        </div>
      </section>
      <section>
        <SkeletonSectionTitle title={t("Vehicle sticker")} />
        <SkeletonRows count={1} boxed />
      </section>
    </Pulse>
  );
}

const ME_PAGES: Record<string, string> = {
  personal: "Personal details",
  programme: "Programme and semester",
  language: "Language",
  security: "Password and security",
};

function me(id: string | undefined, t: Translator) {
  if (id) {
    return (
      <Pulse>
        <PageHeaderBar
          title={ME_PAGES[id] ? t(ME_PAGES[id]) : <Bone className="h-5 w-40" />}
          backLabel={t("Back")}
          backHref="/me"
        />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <Bone className="h-3 w-24" />
            <div className="rounded-field bg-rule h-12" />
          </div>
        ))}
      </Pulse>
    );
  }

  const rows = (titles: string[]) => (
    <div className="divide-rule rounded-card border-rule divide-y border">
      {titles.map((title) => (
        <div key={title} className="flex min-h-11 items-center gap-3 px-4 py-2">
          <div className="bg-blue-soft size-5 rounded" />
          <p className="text-meta flex-1 font-semibold">{t(title)}</p>
          <Bone className="h-3 w-8" />
        </div>
      ))}
    </div>
  );

  return (
    <Pulse>
      <PageHeaderBar title={t("Me")} />
      <div className="rounded-card bg-blue/15 h-38" />
      <section>
        <h2 className="text-caption mb-2 font-bold">{t("Account")}</h2>
        {rows([
          "Personal details",
          "Programme and semester",
          "Password and security",
        ])}
      </section>
      <section>
        <h2 className="text-caption mb-2 font-bold">{t("Preferences")}</h2>
        {rows(["Notifications", "Language"])}
      </section>
    </Pulse>
  );
}

const ACTIVITY_TABS = ["todo", "submitted", "graded"];
const ACTIVITY_FILTERS = ["all", "individual", "group", "quiz"];

function ActivitiesScreen({ query }: { query: URLSearchParams }) {
  const t = useT();

  const tab = Math.max(0, ACTIVITY_TABS.indexOf(query.get("tab") ?? ""));
  const filter = Math.max(
    0,
    ACTIVITY_FILTERS.indexOf(query.get("filter") ?? ""),
  );
  return (
    <Pulse>
      <PageHeaderBar title={t("Activities")} backHref="/home" />
      <Segments labels={["To do", "Submitted", "Graded"]} picked={tab} />
      <div className="-mx-4 flex gap-1.5 overflow-x-hidden px-4">
        {["All", "Individual", "Group", "Quizzes"].map((label, i) => (
          <span
            key={label}
            className={`text-caption flex h-9 shrink-0 items-center rounded-full border px-3 font-bold ${
              i === filter
                ? "border-blue-rule bg-blue-soft text-blue"
                : "border-rule text-ink"
            }`}
          >
            {t(label)}
          </span>
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-card bg-rule h-24" />
      ))}
    </Pulse>
  );
}

const NOTIFICATION_TABS = ["all", "courses", "university"];

function NotificationsScreen({ query }: { query: URLSearchParams }) {
  const t = useT();

  const tab = Math.max(0, NOTIFICATION_TABS.indexOf(query.get("tab") ?? ""));
  return (
    <Pulse>
      <PageHeaderBar
        title={t("Notifications")}
        backHref="/home"
        right={
          <span className="text-caption text-muted font-bold">
            {t("Mark all read")}
          </span>
        }
      />
      <Segments labels={["All", "Courses", "University"]} picked={tab} />
      <div className="pt-3">
        <Bone className="mb-1 h-3 w-14" />
        <SkeletonRows count={6} icon="size-10 rounded-full" />
      </div>
    </Pulse>
  );
}
