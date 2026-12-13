// Owner: Rui Long · Design: the photo header + tabs on screens 07–14
import { IconChevronLeft } from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { countNewPosts, getCourse } from "~/shared/data";
import { BellButton, Photo } from "~/shared/ui";
import { CourseTabBar } from "./_components/CourseTabBar";

import { getT } from "~/shared/i18n/server";
type Props = {
  children: React.ReactNode;
  params: Promise<{ code: string }>;
};

export default async function CourseLayout({ children, params }: Props) {
  const t = await getT();

  const { code } = await params;
  const course = await getCourse(code);
  if (!course) notFound();
  const newPosts = await countNewPosts(course.id);

  return (
    <>
      {/* -mx-4 -mt-3 lets the photo reach the screen edges; on desktop it is a rounded banner instead */}
      <header
        data-wide
        className="bg-blue relative -mx-4 -mt-3 h-44 text-white lg:mx-0 lg:mt-0 lg:overflow-hidden lg:rounded-3xl"
      >
        <Photo
          src="/images/campus.jpg"
          alt=""
          fill
          sizes="(min-width: 1024px) 768px, 100vw"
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
        <div className="absolute inset-x-4 bottom-4">
          <h1 className="text-heading font-extrabold">{course.name}</h1>
          <p className="text-caption text-white/85">
            {course.code} {t("· Section")} {course.section.number} ·{" "}
            {course.faculty && `${course.faculty} · `}
            {course.credits} {t("credits")}
          </p>
        </div>
      </header>

      <CourseTabBar code={course.code} newPosts={newPosts} />
      <div data-tab-panel className="pt-4">
        {children}
      </div>
    </>
  );
}
