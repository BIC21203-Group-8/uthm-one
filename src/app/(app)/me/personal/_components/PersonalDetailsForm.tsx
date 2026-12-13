"use client"; // useActionState shows the errors the server sends back without reloading the page

import { IconCircleCheck } from "@tabler/icons-react";
import { m } from "motion/react";
import { useActionState } from "react";

import { emptyFormState } from "~/shared/forms";
import { SubmitButton, TextField } from "~/shared/ui";
import { updateDetailsAction } from "../actions";

import { useT } from "~/shared/i18n/client";
type Props = {
  phone: string | null;
  personalEmail: string | null;
};

export function PersonalDetailsForm({ phone, personalEmail }: Props) {
  const t = useT();

  // state = whatever updateDetailsAction returned last ({ ok, message, errors, values })
  // formAction = pass this to <form action> instead of updateDetailsAction itself
  const [state, formAction] = useActionState(
    updateDetailsAction,
    emptyFormState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <TextField
        label={t("Mobile number")}
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={state.values?.phone ?? phone}
        error={state.errors?.phone}
        required
      />
      <TextField
        label={t("Personal email")}
        name="personalEmail"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.personalEmail ?? personalEmail}
        error={state.errors?.personalEmail}
        hint={t("Optional. Used if you lose access to your student email.")}
      />

      <SubmitButton>{t("Save changes")}</SubmitButton>

      {/* role="status" makes screen readers announce it */}
      <p
        role="status"
        className="text-caption text-green flex h-5 items-center justify-center gap-1.5 font-bold"
      >
        {state.ok && (
          <m.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-1.5"
          >
            <IconCircleCheck className="size-4" /> {state.message}
          </m.span>
        )}
      </p>
    </form>
  );
}
