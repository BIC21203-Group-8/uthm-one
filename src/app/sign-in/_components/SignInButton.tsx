"use client"; // useFormStatus only works in the browser

import { IconLoader2 } from "@tabler/icons-react";
import { useFormStatus } from "react-dom";

import { useT } from "~/shared/i18n/client";
// Stays blue while signing in (a grey disabled button reads as a flash right before Home appears).
export function SignInButton() {
  const t = useT();

  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="rounded-button text-meta bg-blue flex h-12 w-full items-center justify-center gap-2 px-4 font-bold text-white"
    >
      {pending && <IconLoader2 className="size-5 animate-spin" />}
      {pending ? t("Signing in…") : t("Sign in")}
    </button>
  );
}
