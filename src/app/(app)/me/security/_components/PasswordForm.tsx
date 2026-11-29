"use client"; // shows the server's errors under each field

import { IconCircleCheck } from "@tabler/icons-react";
import { useActionState } from "react";

import { emptyFormState } from "~/shared/forms";
import { SubmitButton, TextField } from "~/shared/ui";
import { changePasswordAction } from "../actions";

export function PasswordForm() {
  const [state, formAction] = useActionState(
    changePasswordAction,
    emptyFormState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <TextField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        error={state.errors?.currentPassword}
      />
      <TextField
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        error={state.errors?.newPassword}
        hint="At least 8 characters."
      />
      <TextField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={state.errors?.confirmPassword}
      />

      <SubmitButton pendingText="Changing…">Change password</SubmitButton>

      <p
        role="status"
        className="text-caption text-green flex h-5 items-center justify-center gap-1.5 font-bold"
      >
        {state.ok && (
          <>
            <IconCircleCheck className="size-4" /> {state.message}
          </>
        )}
      </p>
    </form>
  );
}
