"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { cancelMyBooking } from "~/shared/data";

const schema = z.object({ id: z.string().min(1).max(64) });

// "Cancel booking" (screen 32). cancelMyBooking only touches the student's own booking, before it starts.
export async function cancelBookingAction(formData: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  await cancelMyBooking(parsed.data.id);
  revalidatePath("/campus", "layout"); // this page, the Campus list and the slot grid
}
