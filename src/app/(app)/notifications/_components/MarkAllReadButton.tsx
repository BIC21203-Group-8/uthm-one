"use client"; // useFormStatus only works in the browser

import { useFormStatus } from "react-dom";

import { markAllReadAction } from "../actions";

import { useT } from "~/shared/i18n/client";
// The small blue "Mark all read" action in the header (screen 04).
export function MarkAllReadButton({
  disabled = false,
}: {
  disabled?: boolean;
}) {
  return (
    <form action={markAllReadAction}>
      <Submit disabled={disabled} />
    </form>
  );
}

function Submit({ disabled }: { disabled: boolean }) {
  const t = useT();

  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="text-caption text-blue disabled:text-muted font-bold"
    >
      {pending ? t("Marking…") : t("Mark all read")}
    </button>
  );
}
