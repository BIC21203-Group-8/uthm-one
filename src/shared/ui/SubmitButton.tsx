"use client"; // useFormStatus only works in the browser

import { useFormStatus } from "react-dom";

import { Button } from "./Button";

type SubmitButtonProps = {
  children: React.ReactNode;
  pendingText?: string; // shown while the form is saving, e.g. "Saving…"
  variant?: "primary" | "secondary" | "outline" | "danger";
};

// A <Button type="submit"> that greys out while its form is being sent, so it can't be pressed twice.
// Put it inside a <form action={...}>.
export function SubmitButton({
  children,
  pendingText = "Saving…",
  variant,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending}>
      {pending ? pendingText : children}
    </Button>
  );
}
