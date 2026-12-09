"use client";

// The group chat under "Group files" (screen 24). Not in the design: messages can be pinned to the
// top, and a message can be a task for one member (or anyone) that the group ticks off.
import {
  IconPin,
  IconPinFilled,
  IconSquare,
  IconSquareCheckFilled,
} from "@tabler/icons-react";
import { useState, useTransition } from "react";

import { Avatar, Button, Card, Tag, Toggle } from "~/shared/ui";
import {
  postMessageAction,
  setPinnedAction,
  setTaskDoneAction,
} from "../actions";

import { useT } from "~/shared/i18n/client";

type Message = {
  id: string;
  body: string;
  when: string; // "2h", "Sat", "20 Nov", already translated
  pinned: boolean;
  isTask: boolean;
  done: boolean;
  author: { id: string; name: string };
  assignee: { id: string; name: string } | null;
};

type Props = {
  activityId: string;
  messages: Message[];
  members: { id: string; name: string }[];
  me: string; // the signed-in student's id
  maxLength: number;
};

export function GroupChat({
  activityId,
  messages,
  members,
  me,
  maxLength,
}: Props) {
  const t = useT();

  const [text, setText] = useState("");
  const [asTask, setAsTask] = useState(false);
  const [assigneeId, setAssigneeId] = useState("");
  const [round, setRound] = useState(0); // bumped after sending, to reset the task switch
  const [error, setError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startUpdate] = useTransition();

  const name = (s: { id: string; name: string }) =>
    s.id === me ? t("You") : s.name;

  function send() {
    startSending(async () => {
      const res = await postMessageAction(
        activityId,
        text,
        asTask ? { assigneeId: assigneeId || null } : null,
      );
      if (res.ok) {
        setText("");
        setAsTask(false);
        setAssigneeId("");
        setRound((r) => r + 1);
        setError(null);
      } else {
        setError(res.error ?? t("Could not send."));
      }
    });
  }

  function update(
    id: string,
    run: () => Promise<{ ok: boolean; error?: string }>,
  ) {
    setBusyId(id);
    startUpdate(async () => {
      const res = await run();
      setError(res.ok ? null : (res.error ?? t("Could not save.")));
      setBusyId(null);
    });
  }

  return (
    <section className="space-y-3 pt-1">
      <h2 className="text-body font-bold">{t("Group chat")}</h2>

      {messages.length === 0 ? (
        <p className="text-caption text-muted">
          {t("No messages yet. Plan the work with your group here.")}
        </p>
      ) : (
        <Card>
          {messages.map((m) => {
            const busy = busyId === m.id;
            return (
              <div
                key={m.id}
                className={`flex gap-3 px-4 py-3 ${m.pinned ? "bg-blue-tint" : ""}`}
              >
                <Avatar name={m.author.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-caption text-muted flex items-center gap-1.5">
                    <span className="text-ink truncate font-bold">
                      {name(m.author)}
                    </span>
                    <span className="shrink-0">· {m.when}</span>
                    {m.pinned && <Tag colour="blue">{t("Pinned")}</Tag>}
                  </p>
                  <p className="text-meta mt-0.5 break-words whitespace-pre-wrap">
                    {m.body}
                  </p>
                  {m.isTask && (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={m.done}
                      disabled={busy}
                      onClick={() =>
                        update(m.id, () =>
                          setTaskDoneAction(activityId, m.id, !m.done),
                        )
                      }
                      className={`text-caption mt-1.5 flex items-center gap-1.5 font-semibold disabled:opacity-50 ${
                        m.done ? "text-green" : "text-ink"
                      }`}
                    >
                      {m.done ? (
                        <IconSquareCheckFilled className="size-5" />
                      ) : (
                        <IconSquare className="text-muted size-5" />
                      )}
                      {m.assignee
                        ? t("Task for {name}", { name: name(m.assignee) })
                        : t("Task for anyone")}
                      {m.done && ` · ${t("Done")}`}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={m.pinned ? t("Unpin") : t("Pin")}
                  aria-pressed={m.pinned}
                  onClick={() =>
                    update(m.id, () =>
                      setPinnedAction(activityId, m.id, !m.pinned),
                    )
                  }
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full disabled:opacity-50 ${
                    m.pinned ? "text-blue" : "text-muted"
                  }`}
                >
                  {m.pinned ? (
                    <IconPinFilled className="size-4" />
                  ) : (
                    <IconPin className="size-4" />
                  )}
                </button>
              </div>
            );
          })}
        </Card>
      )}

      <div className="space-y-3">
        <label className="rounded-card border-rule focus-within:border-blue block border px-4 py-3">
          <span className="sr-only">{t("Message")}</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={maxLength}
            rows={2}
            placeholder={t("Write to your group…")}
            className="text-meta placeholder:text-muted/70 block w-full resize-none bg-transparent outline-none"
          />
        </label>

        <div className="flex min-h-10 items-center gap-3">
          <Toggle
            key={round}
            name="asTask"
            label={t("Make this a task")}
            onChange={setAsTask}
          />
          <span className="text-meta">{t("Make this a task")}</span>
          {asTask && (
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              aria-label={t("Task for")}
              className="text-meta rounded-field border-rule ml-auto h-10 min-w-0 border bg-white px-3"
            >
              <option value="">{t("Anyone")}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {name(m)}
                </option>
              ))}
            </select>
          )}
        </div>

        <Button onClick={send} disabled={sending || !text.trim()}>
          {sending ? t("Sending…") : t("Send")}
        </Button>

        {error && <p className="text-caption text-red">{error}</p>}
      </div>
    </section>
  );
}
