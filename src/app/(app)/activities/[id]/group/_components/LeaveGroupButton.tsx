"use client";

// "Leave group" at the bottom of screen 24 (not in the design). Only shown until joining closes.
import { useState, useTransition } from "react";

import { Button } from "~/shared/ui";
import { leaveGroupAction } from "../actions";

import { useT } from "~/shared/i18n/client";

export function LeaveGroupButton({
  activityId,
  groupName,
}: {
  activityId: string;
  groupName: string;
}) {
  const t = useT();

  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-1 pt-2">
      <Button
        variant="danger"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(t("Leave {name}?", { name: groupName }))) return;
          startTransition(async () => {
            const res = await leaveGroupAction(activityId);
            setError(res.error ?? null);
          });
        }}
      >
        {pending ? t("Leaving…") : t("Leave group")}
      </Button>
      {error && <p className="text-caption text-red text-center">{error}</p>}
    </div>
  );
}
