"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { PREF_COOKIES, TEXT_SIZES } from "~/shared/prefs";

const ONE_YEAR = 60 * 60 * 24 * 365;

// "Save" on Me → Accessibility and data saver. Saved in cookies on this device.
export async function savePrefsAction(formData: FormData): Promise<void> {
  const jar = await cookies();
  const options = { path: "/", maxAge: ONE_YEAR, sameSite: "lax" as const };

  // Never trust what the browser sends: only keep a text size we know.
  const text = formData.get("textSize");
  const textSize = TEXT_SIZES.find((s) => s === text) ?? "normal";
  jar.set(PREF_COOKIES.textSize, textSize, options);

  // A switch that is off is not sent at all, so "not there" means off.
  for (const key of ["highContrast", "reduceMotion", "dataSaver"] as const)
    jar.set(PREF_COOKIES[key], formData.get(key) === "on" ? "1" : "0", options);

  revalidatePath("/", "layout");
  redirect("/me");
}
