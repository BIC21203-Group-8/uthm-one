"use server";

// Uploading itself goes through /api/activities/[id]/submission (it needs progress and > 1 MB).
import { revalidatePath } from "next/cache";

import {
  removeOneFile,
  removeMySubmission,
  saveMySubmissionNote,
} from "~/shared/data";
import { deleteUpload } from "~/server/uploads";

export type ActionResult = { ok: boolean; error?: string };

// The ✕ on a submitted file (screens 22 and 24).
export async function removeSubmissionAction(
  activityId: string,
): Promise<ActionResult> {
  const result = await removeMySubmission(activityId);
  if (!result.ok) return result;
  await deleteUpload(result.fileUrl);
  revalidatePath("/activities", "layout");
  return { ok: true };
}

// "Note to lecturer" (screen 22), saved when the box loses focus.
export async function saveNoteAction(
  activityId: string,
  note: string,
): Promise<ActionResult> {
  const result = await saveMySubmissionNote(activityId, note);
  if (result.ok) revalidatePath(`/activities/${activityId}`);
  return result;
}

// The ✕ on one file of a submission (screens 22 and 24).
export async function removeOneFileAction(
  activityId: string,
  fileId: string,
): Promise<ActionResult> {
  const result = await removeOneFile(activityId, fileId);
  if (!result.ok) return result;
  await deleteUpload(result.fileUrl);
  revalidatePath("/activities", "layout");
  return { ok: true };
}
