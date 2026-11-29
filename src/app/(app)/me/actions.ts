"use server";

import { revalidatePath } from "next/cache";

import { signOut } from "~/server/auth";
import { setMyNotifications } from "~/shared/data";

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/sign-in" });
}

// Called straight from the switch, not from a form.
// `on` comes from the browser and anyone can send anything, so check it really is true or false.
export async function setNotificationsAction(on: boolean): Promise<void> {
  if (typeof on !== "boolean") return;
  await setMyNotifications(on);
  revalidatePath("/me");
}
