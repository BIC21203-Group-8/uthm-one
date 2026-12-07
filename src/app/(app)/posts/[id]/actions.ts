"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { addReply } from "~/shared/data";
import { fieldErrors, formValues, type FormState } from "~/shared/forms";

const schema = z.object({
  postId: z.string().min(1).max(64),
  body: z
    .string()
    .trim()
    .min(1, "Write something first.")
    .max(500, "Keep it under 500 characters."),
});

// The send button under a post (screen 09). Same shape as me/personal/actions.ts.
// addReply checks who is signed in and that the post is in one of their courses.
export async function postReplyAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      ok: false,
      errors: fieldErrors(parsed.error),
      values: formValues(formData),
    };
  }

  const saved = await addReply(parsed.data.postId, parsed.data.body);
  if (!saved) {
    return {
      ok: false,
      message: "Couldn't send your reply.",
      values: formValues(formData),
    };
  }

  revalidatePath("/", "layout"); // the reply count in the posts list changes too
  return { ok: true }; // no values: the box is empty again, ready for the next reply
}
