"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { bookCourt } from "~/shared/data";

import { getT } from "~/shared/i18n/server";
const schema = z.object({
  sport: z.string().min(1).max(40),
  court: z.string().max(40),
  startsAt: z.string().datetime(),
});

export type BookState = { message?: string };

// The Book button (screen 31). bookCourt checks the slot again: someone may have taken it (31b).
export async function bookCourtAction(
  _previous: BookState,
  formData: FormData,
): Promise<BookState> {
  const t = await getT();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: t("Pick a time from the grid.") };

  const result = await bookCourt({
    sport: parsed.data.sport,
    court: parsed.data.court || null,
    startsAt: new Date(parsed.data.startsAt),
  });

  // A refused booking changes nothing, so only the message goes back
  if (!result.ok) return { message: result.message };
  revalidatePath("/campus", "layout"); // the grid and the Campus page both change
  redirect(`/campus/bookings/${result.id}`);
}
