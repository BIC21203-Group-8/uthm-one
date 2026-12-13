"use client"; // useActionState shows "wrong password" without reloading the page

import { IconAlertTriangle, IconLock, IconUser } from "@tabler/icons-react";
import { m } from "motion/react";
import { useActionState, useEffect, useRef } from "react";

import { emptyFormState } from "~/shared/forms";
import { motionIsOff } from "~/shared/motion/motionIsOff";
import { TextField } from "~/shared/ui";
import { signInAction } from "../actions";
import { SignInButton } from "./SignInButton";

import { useT } from "~/shared/i18n/client";
export function SignInForm() {
  const t = useT();

  const [state, formAction] = useActionState(signInAction, emptyFormState);
  const passwordBox = useRef<HTMLDivElement>(null);

  // A wrong password gives the field a quick shake, as well as the message under it
  useEffect(() => {
    if (!state.message || motionIsOff()) return;
    passwordBox.current?.animate(
      [
        { translate: "0" },
        { translate: "-8px" },
        { translate: "7px" },
        { translate: "-5px" },
        { translate: "3px" },
        { translate: "0" },
      ],
      { duration: 380, easing: "ease-out" },
    );
  }, [state]);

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
      <div ref={passwordBox} className="mb-2">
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
            <m.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-1.5"
            >
              <IconAlertTriangle className="size-4 shrink-0" /> {state.message}
            </m.span>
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
