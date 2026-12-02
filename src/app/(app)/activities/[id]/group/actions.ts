"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  getCurrentStudent,
  getMyActivityForUpload,
  getMyGroup,
  joinGroup,
  saveGroupSubmission,
} from "~/shared/data";

const MAX_BYTES = 100 * 1024 * 1024; // 100 MB, from the design

export type GroupUploadResult = { ok: boolean; error?: string };

export async function uploadGroupFile(
  activityId: string,
  _prev: GroupUploadResult,
  formData: FormData,
): Promise<GroupUploadResult> {
  await getCurrentStudent(); // makes sure someone is signed in

  const activity = await getMyActivityForUpload(activityId);
  if (!activity) return { ok: false, error: "Activity not found." };

  if (new Date() > activity.dueAt) {
    return { ok: false, error: "The due date has passed." };
  }

  // Only a member of a group can upload for it.
  const group = await getMyGroup(activityId);
  if (!group) return { ok: false, error: "Join a group first." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please choose a file." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "File too large (max 100 MB)." };
  }

  // Never trust the browser's file name: use a random name, keep only the extension.
  const ext = path
    .extname(file.name)
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, "");
  const storedName = `${randomUUID()}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, storedName),
    Buffer.from(await file.arrayBuffer()),
  );

  await saveGroupSubmission(activityId, group.id, `/uploads/${storedName}`);

  revalidatePath(`/activities/${activityId}/group`);
  return { ok: true };
}

export async function joinGroupAction(
  activityId: string,
  groupId: string,
): Promise<{ ok: boolean; error?: string }> {
  const result = await joinGroup(activityId, groupId);
  if (result.ok) revalidatePath(`/activities/${activityId}/group`);
  return result;
}
