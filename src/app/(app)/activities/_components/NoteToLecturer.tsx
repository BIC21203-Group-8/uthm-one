"use client";

// "Note to lecturer" under the upload box (screen 22). Saves when you leave the box.
import { useRef, useState, useTransition } from "react";

import { saveNoteAction } from "../[id]/actions";

export function NoteToLecturer({
  activityId,
  note,
  disabled,
}: {
  activityId: string;
  note: string;
  disabled?: boolean;
}) {
  const saved = useRef(note);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <label className="rounded-card border-rule focus-within:border-blue block border px-4 py-3">
      <span className="text-caption text-muted flex justify-between font-semibold">
        Note to lecturer
        {(pending || status) && (
          <span className={status === "Saved" || pending ? "" : "text-red"}>
            {pending ? "Saving…" : status}
          </span>
        )}
      </span>
      <textarea
        name="note"
        rows={2}
        maxLength={500}
        defaultValue={note}
        disabled={disabled}
        placeholder="Anything your lecturer should know (optional)"
        onBlur={(e) => {
          const value = e.target.value;
          if (value.trim() === saved.current.trim()) return;
          startTransition(async () => {
            const res = await saveNoteAction(activityId, value);
            if (res.ok) saved.current = value;
            setStatus(res.ok ? "Saved" : (res.error ?? "Not saved"));
          });
        }}
        className="text-meta placeholder:text-muted/70 mt-0.5 block w-full resize-none bg-transparent outline-none"
      />
    </label>
  );
}
