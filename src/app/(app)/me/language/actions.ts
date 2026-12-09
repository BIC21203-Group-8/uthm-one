"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { setMyLanguage } from "~/shared/data";
import { LANG_COOKIE } from "~/shared/i18n/translate";
import { isLanguage } from "./languages";

export async function setLanguageAction(formData: FormData): Promise<void> {
  const language = formData.get("language");
  // Never trust what the browser sends: only save a language we know.
  if (!isLanguage(language)) return;

  await setMyLanguage(language);
  // The screens read the language from a cookie, so no database lookup is needed on every page.
  (await cookies()).set(LANG_COOKIE, language, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
  redirect("/me");
}
