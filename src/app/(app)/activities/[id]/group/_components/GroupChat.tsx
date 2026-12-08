"use client";

import { useState, useTransition } from "react";

import {
  postMessageAction,
  setPinnedAction,
  setTaskDoneAction,
} from "../actions";

type Message = {
  id: string;
  body: string;
  pinned: boolean;
  isTask: boolean;
  done: boolean;
  createdAt: string;
  author: { id: string; name: string };
  assignee: { id: string; name: string } | null;
};

type Member = { id: string; name: string };

type Props = {
  activityId: string;
  messages: Message[];
  members: Member[];
  me: string; // the signed-in student's id
};

export function GroupChat({ activityId, messages, members, me }: Props) {
  const [text, setText] = useState("");
  const [asTask, setAsTask] = useState(false);
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function send() {
    startTransition(async () => {
      const res = await postMessageAction(
        activityId,
        text,
        asTask ? { assigneeId: assigneeId || null } : null,
      );
      if (res.ok) {
        setText("");
        setAsTask(false);
        setAssigneeId("");
        setError(null);
      } else {
        setError(res.error ?? "Could not send.");
      }
    });
  }

  function togglePin(m: Message) {
    startTransition(async () => {
      await setPinnedAction(activityId, m.id, !m.pinned);
    });
  }

  function toggleDone(m: Message) {
    startTransition(async () => {
      await setTaskDoneAction(activityId, m.id, !m.done);
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="text-body font-bold">Group chat</h2>

      <div className="space-y-2">
        {messages.length === 0 && (
          <p className="text-caption text-muted">No messages yet.</p>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-card border p-3 ${
              m.pinned ? "border-blue bg-blue-soft" : "border-rule bg-white"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-caption text-muted">
                {m.author.id === me ? "You" : m.author.name} ·{" "}
                {new Date(m.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  timeZone: "Asia/Kuala_Lumpur",
                })}
              </p>
              <button
                type="button"
                onClick={() => togglePin(m)}
                disabled={pending}
                className="text-caption text-blue font-bold"
              >
                {m.pinned ? "Unpin" : "Pin"}
              </button>
            </div>

            <p className="text-meta mt-1 whitespace-pre-wrap">{m.body}</p>

            {m.isTask && (
              <label className="text-caption mt-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={m.done}
                  disabled={pending}
                  onChange={() => toggleDone(m)}
                />
                <span className={m.done ? "text-muted line-through" : ""}>
                  Task
                  {m.assignee
                    ? ` for ${m.assignee.id === me ? "you" : m.assignee.name}`
                    : ""}
                  {m.done ? " · done" : ""}
                </span>
              </label>
            )}
          </div>
        ))}
      </div>

      <div className="border-rule space-y-2 border-t pt-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          rows={2}
          placeholder="Write to your group…"
          className="text-meta rounded-field border-rule w-full border p-2"
        />

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-caption flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={asTask}
              onChange={(e) => setAsTask(e.target.checked)}
            />
            Make this a task
          </label>

          {asTask && (
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="text-caption rounded-field border-rule border px-2 py-1"
            >
              <option value="">Anyone</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id === me ? "You" : m.name}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={send}
            disabled={pending || !text.trim()}
            className="text-caption rounded-button bg-blue ml-auto px-4 py-2 font-bold text-white disabled:opacity-50"
          >
            {pending ? "Sending…" : "Send"}
          </button>
        </div>

        {error && <p className="text-caption text-red">{error}</p>}
      </div>
    </section>
  );
}
