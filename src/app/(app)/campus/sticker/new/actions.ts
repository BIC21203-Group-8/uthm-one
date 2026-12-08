"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { applyForSticker, hasStickerFor } from "~/shared/data";
import { formValues, type FormState } from "~/shared/forms";

import { getT } from "~/shared/i18n/server";
import { checkApplication, DOCUMENTS, tidyPlate } from "./rules";

// "Submit application" (screen 34). Same shape as me/personal/actions.ts, but the checks live in
// rules.ts instead of a zod schema, because the form runs them too, as you type.
export async function applyForStickerAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = await getT();
  const values = formValues(formData);
  const errors = checkApplication(values, t);
  const plateNo = tidyPlate(values.plateNo ?? "");

  if (plateNo && !errors.plateNo && (await hasStickerFor(plateNo)))
    errors.plateNo = t(
      "You already have a sticker application for {plateNo}.",
      { plateNo },
    );

  if (Object.keys(errors).length > 0 || !plateNo)
    return { ok: false, errors, values };

  const [licenceFile, roadTaxFile, grantFile] = DOCUMENTS.map((d) =>
    values[d.name]!.slice(0, 200),
  );
  const id = await applyForSticker({
    kind: values.kind === "motorcycle" ? "motorcycle" : "car",
    plateNo,
    model: values.model!.trim().slice(0, 60),
    colour: values.colour!.trim().slice(0, 40),
    owner: values.owner!.trim().slice(0, 40),
    roadTaxExpiry: new Date(`${values.roadTaxExpiry}T00:00:00+08:00`),
    licenceFile: licenceFile!,
    roadTaxFile: roadTaxFile!,
    grantFile: grantFile!,
  });

  revalidatePath("/campus", "layout");
  redirect(`/campus/sticker?id=${id}`);
}
