"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { registerForSession } from "~/shared/data";

export async function registerCoursesAction(formData: FormData) {
  const courses = String(formData.get("courses") ?? "");
  const sectionIds = formData.getAll("sectionIds").map(String);
  const result = await registerForSession(sectionIds);
  const conflict =
    !result.ok && "conflict" in result
      ? (result.conflict as
          { courseId: string; sectionNumber: number } | undefined)
      : undefined;
  if (!result.ok && result.reason === "seat-taken" && conflict) {
    const query = new URLSearchParams({
      error: "seat-taken",
      selected: courses,
      courseId: conflict.courseId,
      sectionNumber: String(conflict.sectionNumber),
    });
    redirect(`/registration?${query.toString()}`);
  }
  if (!result.ok)
    redirect(
      `/registration/timetable?courses=${encodeURIComponent(courses)}&error=${result.reason}`,
    );
  revalidatePath("/registration");
  revalidatePath("/registration/done");
  revalidatePath("/courses");
  redirect("/registration/done");
}
