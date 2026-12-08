"use client";

// The list of groups with a pick-one circle, and the "Group 4 selected · Join group" bar (screen 23).
import { IconCheck } from "@tabler/icons-react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

import { Appear, Avatar } from "~/shared/ui";
import { joinGroupAction, type JoinState } from "../actions";

import { useT } from "~/shared/i18n/client";
type Group = {
  id: string;
  name: string;
  members: { id: string; name: string }[];
};

type Props = {
  activityId: string;
  groups: Group[];
  groupSize: number;
  closed: boolean; // joining has closed
};

export function GroupPicker({ activityId, groups, groupSize, closed }: Props) {
  const t = useT();

  const [picked, setPicked] = useState<string | null>(null);
  const [state, formAction] = useActionState<JoinState, FormData>(
    joinGroupAction.bind(null, activityId),
    {},
  );
  const group = groups.find((g) => g.id === picked);
  const withRoom = groups.filter((g) => g.members.length < groupSize).length;

  return (
    <form action={formAction} className="flex flex-1 flex-col">
      <fieldset
        disabled={closed}
        className="rounded-card border-rule divide-rule divide-y overflow-hidden border"
      >
        <legend className="sr-only">{t("Groups")}</legend>
        {groups.map((g) => {
          const open = groupSize - g.members.length;
          const full = open <= 0;
          const isPicked = g.id === picked;
          return (
            <label
              key={g.id}
              className={`flex min-h-14 items-center gap-3 px-4 py-2 ${
                isPicked ? "bg-blue-tint" : ""
              } ${full || closed ? "" : "cursor-pointer"}`}
            >
              <input
                type="radio"
                name="groupId"
                value={g.id}
                disabled={full}
                checked={isPicked}
                onChange={() => setPicked(g.id)}
                className="peer sr-only"
              />
              <span
                className={`text-meta w-18 shrink-0 font-bold ${full ? "text-muted/60" : ""}`}
              >
                {g.name}
              </span>
              <span
                className={`flex flex-1 gap-1 ${full ? "opacity-40 grayscale" : ""}`}
                aria-label={g.members.map((m) => m.name).join(", ")}
              >
                {g.members.map((m) => (
                  <Avatar key={m.id} name={m.name} size="sm" />
                ))}
                {Array.from({ length: Math.max(0, open) }, (_, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="border-rule size-8 rounded-full border-2 border-dashed"
                  />
                ))}
              </span>
              <span
                className={`text-caption shrink-0 font-bold ${full ? "text-muted/70" : "text-green"}`}
              >
                {full ? t("Full") : t("{open} open", { open })}
              </span>
              <span
                aria-hidden
                className={`peer-focus-visible:ring-blue/40 flex size-6 shrink-0 items-center justify-center rounded-full border-2 peer-focus-visible:ring-2 ${
                  isPicked
                    ? "border-blue bg-blue text-white"
                    : full
                      ? "border-rule bg-soft"
                      : "border-muted/50"
                }`}
              >
                {isPicked && <IconCheck className="size-4" />}
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className="min-h-4 flex-1" />

      {/* Pinned to the bottom: the bottom nav is hidden on this screen. */}
      <div className="border-rule sticky bottom-0 -mx-4 mt-4 border-t bg-white px-4 pt-3 pb-4">
        <Appear show={!!state.error}>
          <p role="alert" className="text-caption text-red mb-2">
            {state.error}
          </p>
        </Appear>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="text-meta truncate font-extrabold">
              {closed
                ? t("Joining has closed")
                : group
                  ? t("{name} selected", { name: group.name })
                  : t("Pick a group")}
            </p>
            <p className="text-caption text-muted truncate">
              {closed
                ? t("Ask your lecturer to add you to a group")
                : group
                  ? group.members.length
                    ? group.members.map((m) => m.name.split(" ")[0]).join(", ")
                    : t("No one yet · you'll be the leader")
                  : withRoom === 1
                    ? t("1 group has room")
                    : t("{withRoom} groups have room", { withRoom })}
            </p>
          </div>
          <JoinButton disabled={!group || closed} />
        </div>
      </div>
    </form>
  );
}

function JoinButton({ disabled }: { disabled: boolean }) {
  const t = useT();

  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="rounded-button bg-blue text-meta disabled:bg-rule disabled:text-muted h-12 shrink-0 px-6 font-bold text-white transition-[scale,background-color] enabled:active:scale-[.97]"
    >
      {pending ? t("Joining…") : t("Join group")}
    </button>
  );
}
