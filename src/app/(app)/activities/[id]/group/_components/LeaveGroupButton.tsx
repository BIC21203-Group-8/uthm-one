"use client";

import { useState, useTransition } from "react";

import { leaveGroupAction } from "../actions";

export function LeaveGroupButton({
  activityId,
  groupName,
}: {
  activityId: string;
  groupName: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`Leave ${groupName}?`)) return;
          startTransition(async () => {
            const res = await leaveGroupAction(activityId);
            setError(res.error ?? null);
          });
        }}
        className="text-meta rounded-button border-rule text-red w-full border bg-white py-3 font-bold disabled:opacity-50"
      >
        {pending ? "Leaving…" : "Leave group"}
      </button>
      {error && <p className="text-caption text-red">{error}</p>}
    </div>
  );
}
