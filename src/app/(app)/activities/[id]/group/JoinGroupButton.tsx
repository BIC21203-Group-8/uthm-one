"use client";

import { useState, useTransition } from "react";

import { joinGroupAction } from "./actions";

export function JoinGroupButton({
  activityId,
  groupId,
}: {
  activityId: string;
  groupId: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="text-right">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await joinGroupAction(activityId, groupId);
            setError(res.ok ? null : (res.error ?? "Could not join."));
          })
        }
        className="text-caption text-blue font-bold disabled:opacity-50"
      >
        {pending ? "Joining…" : "Join"}
      </button>
      {error && <p className="text-caption text-red">{error}</p>}
    </div>
  );
}
