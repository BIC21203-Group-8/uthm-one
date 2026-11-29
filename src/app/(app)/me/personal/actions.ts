"use server";

// THE example of saving a form. Copy this shape for any form that needs to show errors:
//   1. read the form,  2. check it with zod,  3. save through ~/shared/data,  4. tell the form what happened.

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { updateMyDetails } from "~/shared/data";
import { fieldErrors, formValues, type FormState } from "~/shared/forms";

// The rules for each field, with the message to show when it's wrong.
const schema = z.object({
  phone: z
    .string()
    .trim()
    .refine((v) => /^(\+?60|0)1\d{8,9}$/.test(v.replace(/[\s-]/g, "")), {
      message: "Use a Malaysian mobile number, like 012-345 6789.",
    }),
  personalEmail: z
    .string()
    .trim()
    .email("That doesn't look like an email address.")
    .or(z.literal("")) // allowed to be left empty
    .transform((v) => v || null), // save empty as "no email"
});

// useActionState calls this with what it returned last time (unused here) and the form's data.
export async function updateDetailsAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    // Send back the errors AND what they typed, so the fields don't go blank.
    return {
      ok: false,
      errors: fieldErrors(parsed.error),
      values: formValues(formData),
    };
  }

  await updateMyDetails(parsed.data);
  revalidatePath("/me/personal"); // show the saved values next time the page loads
  return { ok: true, message: "Saved", values: formValues(formData) };
}
