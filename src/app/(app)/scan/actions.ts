"use server";

import { revalidatePath } from "next/cache";

import { recordScannedAttendance } from "~/shared/data";

export async function scanAttendanceAction(value: string) {
  const result = await recordScannedAttendance(value);
  if (result.status === "recorded" || result.status === "already-recorded") {
    revalidatePath("/scan");
  }
  return result;
}
