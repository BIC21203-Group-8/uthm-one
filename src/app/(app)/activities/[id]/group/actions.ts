"use server";

import { revalidatePath } from "next/cache";

import { joinGroup, leaveGroup } from "~/shared/data";

export type JoinState = { error?: string };

// "Join group" (screen 23). The form sends the picked group as groupId.
export async function joinGroupAction(
  activityId: string,
  _prev: JoinState,
  formData: FormData,
): Promise<JoinState> {
  const groupId = String(formData.get("groupId") ?? "");
  if (!groupId) return { error: "Pick a group first." };

  const result = await joinGroup(activityId, groupId);
  if (!result.ok) return { error: result.error };
  revalidatePath("/activities", "layout");
  return {};
}

// "Leave group" (screen 24). Only before joining closes.
export async function leaveGroupAction(
  activityId: string,
): Promise<{ error?: string }> {
  const result = await leaveGroup(activityId);
  if (!result.ok) return { error: result.error };
  revalidatePath("/activities", "layout");
  return {};
}
