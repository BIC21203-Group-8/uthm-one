"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { AuthError } from "next-auth";

import { signIn } from "~/server/auth";
import { getLanguageForMatricNo } from "~/shared/data";
import { isLang, LANG_COOKIE } from "~/shared/i18n/translate";
import { formValues, type FormState } from "~/shared/forms";

import { getT } from "~/shared/i18n/server";
// useActionState calls this with what it returned last time (unused here) and the form's data.
export async function signInAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = await getT();

  try {
    await signIn("credentials", {
      matricNo: formData.get("matricNo"),
      password: formData.get("password"),
      redirectTo: "/home",
    });
  } catch (error) {
    // Wrong details: answer the form instead of redirecting back to /sign-in?error=1.
    if (error instanceof AuthError) {
      return {
        ok: false,
        message: t("Wrong matric number or password."),
        values: formValues(formData, ["password"]), // keep the matric number they typed
      };
    }
    // A successful sign-in "throws" a redirect to /home. Before letting it through, use the language the
    // student saved on their account, so Bahasa Melayu follows them to a new phone.
    await rememberLanguage(formData.get("matricNo"));
    throw error;
  }
  return { ok: true };
}

async function rememberLanguage(matricNo: FormDataEntryValue | null) {
  if (typeof matricNo !== "string") return;
  const language = await getLanguageForMatricNo(matricNo);
  if (isLang(language))
    (await cookies()).set(LANG_COOKIE, language, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
}

// The English / Bahasa Melayu buttons on the sign-in page. Only changes this device.
export async function setDeviceLanguageAction(formData: FormData) {
  const language = formData.get("language");
  if (!isLang(language)) return;
  (await cookies()).set(LANG_COOKIE, language, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
