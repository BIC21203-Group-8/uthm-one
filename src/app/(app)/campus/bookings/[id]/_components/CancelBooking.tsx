"use client"; // asks "are you sure?" before cancelling

import { useState } from "react";

import { Button, SubmitButton } from "~/shared/ui";

import { cancelBookingAction } from "../actions";

import { useT } from "~/shared/i18n/client";
export function CancelBooking({ id, title }: { id: string; title: string }) {
  const t = useT();

  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <Button variant="danger" onClick={() => setAsking(true)}>
        {t("Cancel booking")}
      </Button>
    );
  }

  return (
    <div
      className="rounded-card border-rule space-y-3 border p-4"
      role="alertdialog"
      aria-labelledby="cancel-title"
    >
      <div>
        <p id="cancel-title" className="text-meta font-bold">
          {t("Cancel")} {title}?
        </p>
        <p className="text-caption text-muted">
          {t(
            "The court goes back to other students. You can book another slot after.",
          )}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setAsking(false)}>
          {t("Keep it")}
        </Button>
        <form action={cancelBookingAction} className="flex-1">
          <input type="hidden" name="id" value={id} />
          <SubmitButton variant="danger" pendingText={t("Cancelling…")}>
            {t("Yes, cancel")}
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
