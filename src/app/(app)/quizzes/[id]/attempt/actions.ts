"use server";

// Called straight from the quiz screen (not from a <form>), so the inputs are checked with zod here.
// The data functions check who is signed in and that the attempt is theirs.

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { saveAnswer, submitAttempt, type SaveResult } from "~/shared/data";

const id = z.string().min(1).max(64);

const saveSchema = z.object({
  quizId: id,
  questionId: id,
  optionId: id.nullable(),
  flagged: z.boolean(),
});

export async function saveAnswerAction(input: unknown): Promise<SaveResult> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  return saveAnswer(parsed.data);
}

const submitSchema = z.object({
  quizId: id,
  reason: z.enum(["manual", "timeout"]),
});

export async function submitAttemptAction(input: unknown): Promise<void> {
  const parsed = submitSchema.safeParse(input);
  if (!parsed.success) return;

  await submitAttempt(parsed.data.quizId, parsed.data.reason);
  // Home, the course pages and the start page all show whether the quiz is still to do,
  // so drop every cached page, including ones the browser kept for the back button.
  revalidatePath("/", "layout");
}
