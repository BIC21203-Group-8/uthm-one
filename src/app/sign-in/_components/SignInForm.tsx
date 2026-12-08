"use client"; // useActionState shows "wrong password" without reloading the page

import { IconAlertTriangle, IconLock, IconUser } from "@tabler/icons-react";
import { useActionState } from "react";

import { emptyFormState } from "~/shared/forms";
import { TextField } from "~/shared/ui";
import { signInAction } from "../actions";
import { SignInButton } from "./SignInButton";

import { useT } from "~/shared/i18n/client";
export function SignInForm() {
  const t = useT();

  const [state, formAction] = useActionState(signInAction, emptyFormState);

  return (
    <form action={formAction} className="space-y-4">
      <TextField
        label={t("Matric number")}
        name="matricNo"
        icon={<IconUser className="size-5" />}
        defaultValue={state.values?.matricNo ?? "AI230145"}
        autoComplete="username"
        required
      />
      <div className="mb-2">
        <TextField
          label={t("Password")}
          name="password"
          type="password"
          icon={<IconLock className="size-5" />}
          autoComplete="current-password"
          required
          error={!!state.message}
        />
        {/* Space for the error is always kept, so it appearing doesn't push the form around */}
        <p
          role="alert"
          className="text-caption text-red mt-1.5 flex min-h-[18px] gap-1.5"
        >
          {state.message && (
            <>
              <IconAlertTriangle className="size-4 shrink-0" /> {state.message}
            </>
          )}
        </p>
      </div>

      <div className="text-caption flex items-center justify-between">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="remember"
            defaultChecked
            className="accent-blue size-4"
          />
          {t("Keep me signed in")}
        </label>
        <a href="#" className="text-blue font-bold">
          {t("Forgot password?")}
        </a>
      </div>

      <div className="pt-2">
        <SignInButton />
      </div>
    </form>
  );
}
