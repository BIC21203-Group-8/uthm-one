"use server";

import { revalidatePath } from "next/cache";

import {
  joinGroup,
  leaveGroup,
  postGroupMessage,
  setMessagePinned,
  setTaskDone,
} from "~/shared/data";

import { getT } from "~/shared/i18n/server";

export type JoinState = { error?: string };

// "Join group" (screen 23). The form sends the picked group as groupId.
export async function joinGroupAction(
  activityId: string,
  _prev: JoinState,
  formData: FormData,
): Promise<JoinState> {
  const t = await getT();

  const groupId = String(formData.get("groupId") ?? "");
  if (!groupId) return { error: t("Pick a group first.") };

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

// Chat: post a message, optionally as a task for one group member (screen 24's chat box).
export async function postMessageAction(
  activityId: string,
  body: string,
  task: { assigneeId: string | null } | null,
): Promise<{ ok: boolean; error?: string }> {
  const result = await postGroupMessage(activityId, body, task);
  if (result.ok) revalidatePath(`/activities/${activityId}/group`);
  return result;
}

// Pin or unpin a message.
export async function setPinnedAction(
  activityId: string,
  messageId: string,
  pinned: boolean,
): Promise<{ ok: boolean; error?: string }> {
  const result = await setMessagePinned(activityId, messageId, pinned);
  if (result.ok) revalidatePath(`/activities/${activityId}/group`);
  return result;
}

// Tick a task done or undo it.
export async function setTaskDoneAction(
  activityId: string,
  messageId: string,
  done: boolean,
): Promise<{ ok: boolean; error?: string }> {
  const result = await setTaskDone(activityId, messageId, done);
  if (result.ok) revalidatePath(`/activities/${activityId}/group`);
  return result;
}
