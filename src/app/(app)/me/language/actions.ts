"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { setMyLanguage } from "~/shared/data";
import { isLanguage } from "./languages";

export async function setLanguageAction(formData: FormData): Promise<void> {
  const language = formData.get("language");
  // Never trust what the browser sends: only save a language we know.
  if (!isLanguage(language)) return;

  await setMyLanguage(language);
  revalidatePath("/me");
  redirect("/me");
}
