"use server";

import { revalidatePath } from "next/cache";

import { markAllNotificationsRead } from "~/shared/data";

export async function markAllReadAction(): Promise<void> {
  await markAllNotificationsRead();
  revalidatePath("/notifications");
}
