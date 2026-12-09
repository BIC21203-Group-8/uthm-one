"use client"; // useActionState shows the error the server sends back without reloading the page

import { IconSend } from "@tabler/icons-react";
import { useActionState, useEffect, useRef } from "react";

import { Appear } from "~/shared/ui";

import { emptyFormState } from "~/shared/forms";
import { postReplyAction } from "../actions";

import { useT } from "~/shared/i18n/client";
export function ReplyForm({ postId }: { postId: string }) {
  const t = useT();

  const [state, formAction, pending] = useActionState(
    postReplyAction,
    emptyFormState,
  );
  const form = useRef<HTMLFormElement>(null);

  // After a reply is saved, bring the new reply (just above the box) into view.
  useEffect(() => {
    if (state.ok && !pending) {
      form.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [state, pending]);

  const error = state.errors?.body ?? (state.ok ? undefined : state.message);

  return (
    // Pinned to the bottom of the screen, like the other pages that hide the bottom nav
    <form
      ref={form}
      action={formAction}
      className="border-rule sticky bottom-0 -mx-4 mt-auto border-t bg-white px-4 pt-3 pb-4"
    >
      <input type="hidden" name="postId" value={postId} />
      <Appear show={!!error}>
        <p role="alert" className="text-caption text-red mb-2 font-bold">
          {error}
        </p>
      </Appear>
      <div className="bg-soft flex h-12 items-center gap-2 rounded-full pr-1.5 pl-4">
        <input
          name="body"
          defaultValue={state.values?.body ?? ""}
          placeholder={t("Write a reply")}
          aria-label={t("Write a reply")}
          autoComplete="off"
          maxLength={500}
          className="text-meta min-w-0 flex-1 bg-transparent outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          aria-label={t("Send reply")}
          className="bg-blue disabled:bg-rule disabled:text-muted flex size-9 shrink-0 items-center justify-center rounded-full text-white transition-[scale,background-color] enabled:active:scale-90"
        >
          <IconSend className="size-4" />
        </button>
      </div>
    </form>
  );
}
