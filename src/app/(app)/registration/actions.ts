"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { registerForSession } from "~/shared/data";

export async function registerCoursesAction(formData: FormData) {
  const courses = String(formData.get("courses") ?? "");
  const sectionIds = formData.getAll("sectionIds").map(String);
  const result = await registerForSession(sectionIds);
  if (
    !result.ok &&
    result.reason === "seat-taken" &&
    "conflict" in result
  ) {
    const params = new URLSearchParams({
      error: "seat-taken",
      selected: courses,
      courseId: result.conflict.courseId,
      sectionId: result.conflict.sectionId,
    });
    redirect(`/registration?${params.toString()}`);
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
