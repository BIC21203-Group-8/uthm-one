"use server";

import { z } from "zod";

import { changeMyPassword } from "~/shared/data";
import { fieldErrors, type FormState } from "~/shared/forms";

import { getT } from "~/shared/i18n/server";
import type { Translator } from "~/shared/i18n/translate";
const makeSchema = (t: Translator) =>
  z
    .object({
      currentPassword: z.string().min(1, t("Enter your current password.")),
      newPassword: z.string().min(8, t("Use at least 8 characters.")),
      confirmPassword: z.string(),
    })
    // A rule that compares two fields goes on the whole object; `path` says which field shows the message.
    .refine((v) => v.newPassword === v.confirmPassword, {
      message: t("The two passwords don't match."),
      path: ["confirmPassword"],
    })
    .refine((v) => v.newPassword !== v.currentPassword, {
      message: t("Pick a password you haven't used here."),
      path: ["newPassword"],
    });

export async function changePasswordAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = await getT();

  const parsed = makeSchema(t).safeParse(Object.fromEntries(formData));
  // No `values` in any reply: passwords are never sent back to the browser, so the fields clear.
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const changed = await changeMyPassword(
    parsed.data.currentPassword,
    parsed.data.newPassword,
  );
  if (!changed)
    return {
      ok: false,
      errors: { currentPassword: t("That's not your current password.") },
    };

  return { ok: true, message: t("Password changed") };
}
