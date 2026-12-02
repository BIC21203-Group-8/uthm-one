"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { startAttempt } from "~/shared/data";

const schema = z.object({ quizId: z.string().min(1).max(64) });

// The Start quiz button (screen 26). A POST, never a link: link prefetching would start the quiz.
// startAttempt checks who is signed in, that the quiz is theirs and open, and never makes a second attempt.
export async function startQuizAction(formData: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/courses");

  const { quizId } = parsed.data;
  const result = await startAttempt(quizId);
  if (result.ok) revalidatePath("/", "layout"); // the quiz list now says "Continue"
  redirect(result.ok ? `/quizzes/${quizId}/attempt` : `/quizzes/${quizId}`);
}
